const fs = require('fs');
const path = require('path');

const moveMap = {
  'Home.jsx': 'home',
  'Login.jsx': 'auth',
  'Register.jsx': 'auth',
  'AnimalList.jsx': 'animal',
  'AnimalDetail.jsx': 'animal',
  'RescueList.jsx': 'rescue',
  'Donate.jsx': 'donation',
  'EventList.jsx': 'event',
  'Blog.jsx': 'news',
  'BlogPost.jsx': 'news',
  'Profile.jsx': 'user'
};

const srcPagesDir = path.join(__dirname, 'src', 'pages');
const featuresDir = path.join(__dirname, 'src', 'features');

Object.entries(moveMap).forEach(([file, feature]) => {
  const oldPath = path.join(srcPagesDir, file);
  const newDir = path.join(featuresDir, feature, 'pages');
  if (!fs.existsSync(newDir)) fs.mkdirSync(newDir, { recursive: true });
  
  const newPath = path.join(newDir, file);
  if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
    console.log(`Moved ${file} to features/${feature}/pages/`);
  }
});

// Update imports in App.jsx
const appPath = path.join(__dirname, 'src', 'App.jsx');
if (fs.existsSync(appPath)) {
  let appContent = fs.readFileSync(appPath, 'utf8');
  Object.entries(moveMap).forEach(([file, feature]) => {
    const componentName = file.replace('.jsx', '');
    const oldImport = `import('./pages/${componentName}')`;
    const newImport = `import('./features/${feature}/pages/${componentName}')`;
    appContent = appContent.replace(oldImport, newImport);
  });
  fs.writeFileSync(appPath, appContent);
  console.log('Updated App.jsx imports.');
}
