const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'app', 'assessments', 'create', 'page.tsx');

try {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace all Grid components with Box components
  
  // Replace Grid container patterns
  content = content.replace(/<Grid\s+spacing=\{([^}]+)\}>/g, '<Box sx={{ display: "flex", flexWrap: "wrap", gap: $1 }}>');
  content = content.replace(/<Grid\s+spacing=(\d+)>/g, '<Box sx={{ display: "flex", flexWrap: "wrap", gap: $1 }}>');
  content = content.replace(/<Grid\s+container\s+spacing=\{([^}]+)\}>/g, '<Box sx={{ display: "flex", flexWrap: "wrap", gap: $1 }}>');
  content = content.replace(/<Grid\s+container\s+spacing=(\d+)>/g, '<Box sx={{ display: "flex", flexWrap: "wrap", gap: $1 }}>');

  // Replace Grid size patterns (already converted)
  content = content.replace(/<Grid\s+size=\{\{\s*xs:\s*(\d+)\s*\}\}>/g, '<Box sx={{ flex: "1 1 $10%", minWidth: 0 }}>');
  content = content.replace(/<Grid\s+size=\{\{\s*xs:\s*(\d+),\s*md:\s*(\d+)\s*\}\}>/g, '<Box sx={{ flex: { xs: "1 1 $10%", md: "1 1 $20%" }, minWidth: 0 }}>');
  content = content.replace(/<Grid\s+size=\{\{\s*xs:\s*(\d+),\s*md:\s*(\d+)\s*\}\}\s+key=([^>]+)>/g, '<Box key=$3 sx={{ flex: { xs: "1 1 $10%", md: "1 1 $20%" }, minWidth: 0 }}>');
  content = content.replace(/<Grid\s+size=\{\{\s*xs:\s*(\d+)\s*\}\}\s+key=([^>]+)>/g, '<Box key=$2 sx={{ flex: "1 1 $10%", minWidth: 0 }}>');

  // Replace Grid item patterns (not yet converted)
  content = content.replace(/<Grid\s+item\s+xs=(\d+)\s+md=(\d+)>/g, '<Box sx={{ flex: { xs: "1 1 $10%", md: "1 1 $20%" }, minWidth: 0 }}>');
  content = content.replace(/<Grid\s+item\s+xs=(\d+)>/g, '<Box sx={{ flex: "1 1 $10%", minWidth: 0 }}>');
  content = content.replace(/<Grid\s+item\s+xs=(\d+)\s+key=([^>]+)>/g, '<Box key=$2 sx={{ flex: "1 1 $10%", minWidth: 0 }}>');
  content = content.replace(/<Grid\s+item\s+xs=(\d+)\s+md=(\d+)\s+key=([^>]+)>/g, '<Box key=$3 sx={{ flex: { xs: "1 1 $10%", md: "1 1 $20%" }, minWidth: 0 }}>');

  // Replace closing Grid tags
  content = content.replace(/<\/Grid>/g, '</Box>');

  fs.writeFileSync(filePath, content);
  console.log('Successfully replaced all Grid components with Box components');
} catch (error) {
  console.error('Error:', error.message);
}
