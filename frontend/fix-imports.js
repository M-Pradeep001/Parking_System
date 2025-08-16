const fs = require('fs');
const path = require('path');

function replaceAliases(dir) {
  fs.readdirSync(dir).forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      replaceAliases(filePath);
    } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
      let content = fs.readFileSync(filePath, 'utf8');
      // Replace @/something with ./something (relative path)
      content = content.replace(/from\s+['"]@\/(.*?)['"]/g, (match, p1) => {
        return `from './${p1}'`.replace(/\/\.\//g, '/');
      });
      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

replaceAliases(path.join(__dirname, 'src'));
console.log('✅ All @/ imports converted to relative paths.');
