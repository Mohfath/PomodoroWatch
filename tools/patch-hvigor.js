// Fixes watch (Lite Wearable) builds in @ohos/hvigor-ohos-plugin 2.4.2.
// Run again after anything reinstalls node_modules: node tools/patch-hvigor.js
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'node_modules', '@ohos', 'hvigor-ohos-plugin', 'src', 'tasks', 'legacy-tasks');

const patches = [
  {
    // The bin tool does not truncate an existing file: remove the old bin first.
    file: 'legacy-gen-lite-source.js',
    from: 'file_util_js_1.FileUtil.checkDirWithoutDelete(t.getModuleBinOutput());',
    to: 'file_util_js_1.FileUtil.checkDirWithoutDelete(t.getModuleBinOutput()),fs_extra_1.default.removeSync(path_1.default.resolve(t.getModuleBinOutput(),this.targetData.getModuleTargetOutputFileName("",null,build_directory_const_js_1.BuildArtifactExtension.DOT_BIN)));',
  },
  {
    // Signing onto its own input erases the app: sign a temporary copy.
    // The task does not track the bin, so make it run on every build.
    file: 'legacy-sign-lite-bin.js',
    from: 'doTaskAction(){this.signUtil.sign(new sign_model_js_1.SignModel(sign_type_enum_js_1.SignTypeEnum.BIN,this.inputFile,this.outputFile))}',
    to: 'declareInputs(){return super.declareInputs().set("alwaysRun",Date.now())}doTaskAction(){const fs=require("fs"),dir=fs.mkdtempSync(path.join(require("os").tmpdir(),"litebin-")),tmp=path.join(dir,"unsigned.bin");fs.copyFileSync(this.inputFile,tmp),this.signUtil.sign(new sign_model_js_1.SignModel(sign_type_enum_js_1.SignTypeEnum.BIN,tmp,this.outputFile)),fs.rmSync(dir,{recursive:!0,force:!0})}',
  },
  {
    // Packaging does not track the bin either and keeps an old .hap.
    file: 'legacy-package-hap.js',
    from: 'declareInputs(){return(new Map).set("needPackBin",this.needPackBin).set("needPackShell",this.needPackShell)}',
    to: 'declareInputs(){return(new Map).set("needPackBin",this.needPackBin).set("needPackShell",this.needPackShell).set("alwaysRun",this.needPackBin?Date.now():0)}',
  },
];

// Check every file before writing any.
const pending = [];
for (const { file, from, to } of patches) {
  const target = path.join(dir, file);
  const text = fs.readFileSync(target, 'utf8');
  if (text.includes(to)) {
    console.log(`already patched: ${file}`);
  } else if (text.split(from).length === 2) {
    pending.push({ file, target, text: text.replace(from, () => to) });
  } else {
    console.error(`cannot patch ${file}: expected code not found (different plugin version?). Nothing changed.`);
    process.exit(1);
  }
}
for (const { file, target, text } of pending) {
  fs.copyFileSync(target, `${target}.orig`);
  fs.writeFileSync(target, text);
  console.log(`patched: ${file} (original saved as ${file}.orig)`);
}
