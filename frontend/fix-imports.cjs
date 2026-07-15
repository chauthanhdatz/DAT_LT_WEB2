const fs = require('fs');
const path = require('path');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(file));
    } else {
      if (file.endsWith('.jsx') || file.endsWith('.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const featuresDir = path.join(__dirname, 'src', 'features');
const files = getFiles(featuresDir);

files.forEach(file => {
  if (file.includes(path.join('features', 'admin', 'services'))) return; // skip
  if (file.includes(path.join('services'))) return; // skip services, we already created them properly

  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // Replace ../components with ../../../components
  content = content.replace(/'\.\.\/components/g, "'../../../components");
  content = content.replace(/"\.\.\/components/g, '"../../../components');

  content = content.replace(/'\.\.\/context/g, "'../../../context");
  content = content.replace(/"\.\.\/context/g, '"../../../context');

  content = content.replace(/'\.\.\/services/g, "'../../../services");
  content = content.replace(/"\.\.\/services/g, '"../../../services');

  content = content.replace(/'\.\.\/assets/g, "'../../../assets");
  content = content.replace(/"\.\.\/assets/g, '"../../../assets');

  content = content.replace(/'\.\.\/routes/g, "'../../../routes");
  content = content.replace(/"\.\.\/routes/g, '"../../../routes');

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log(`Updated imports in ${file}`);
  }
});
