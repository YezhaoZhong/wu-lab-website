"""Rearrange the supplied vector artwork without changing its paths or colors."""
import copy
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

root_dir = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else root_dir.parent / 'target-2035.svg'
ns = 'http://www.w3.org/2000/svg'
ET.register_namespace('', ns)
tag = lambda name: f'{{{ns}}}{name}'
original = ET.parse(source).getroot()
parts = [node for node in original if node.tag in (tag('g'), tag('path'))]
assert len(parts) == 3, 'Review artwork structure before regenerating'
assert parts[1].get('fill') == '#023560' and parts[2].get('fill') == '#0484a7'
# Visible bounds measured with Inkscape, including the globe clipping path.
bounds = [(14.2, 114.5, 431.6, 450.714),
          (466.745, 259.9, 318.255, 64.041),
          (526.5, 351.892, 197.384, 62.2959)]
height, stretch, gap = 20, 1.15, 6
canvas_height = height * 1.8225
output = ET.Element(tag('svg'))
ET.SubElement(output, tag('title')).text = 'Target 2035'
output.append(copy.deepcopy(original.find(tag('defs'))))
row = ET.SubElement(output, tag('g'), {'transform': f'scale({stretch} 1)'})
x = 0
for index, (node, (left, top, width, native_height)) in enumerate(zip(parts, bounds)):
    part_height = canvas_height if index == 0 else height
    scale = part_height / native_height
    y = (canvas_height - part_height) / 2
    group = ET.SubElement(row, tag('g'), {
        'transform': f'translate({x:.6f} {y:.6f}) scale({scale:.9f}) translate({-left} {-top})'
    })
    group.append(copy.deepcopy(node))
    x += width * scale + gap
width = (x - gap) * stretch
output.set('viewBox', f'0 0 {width:.6f} {canvas_height}')
output.set('width', f'{width:.6f}')
output.set('height', str(canvas_height))
destination = root_dir / 'assets/branding/target2035-header.svg'
ET.ElementTree(output).write(destination, encoding='unicode')
print(f'Generated {destination.name}: single row, original colors, 15% wider')
dark_output = copy.deepcopy(output)
dark_row = dark_output.find(tag('g'))
dark_target = dark_row[1][0]
assert dark_target.get('fill') == '#023560'
dark_target.set('fill', '#ffffff')
dark_destination = destination.with_name('target2035-header-dark.svg')
ET.ElementTree(dark_output).write(dark_destination, encoding='unicode')
print(f'Generated {dark_destination.name}: only TARGET lettering changed to white')
