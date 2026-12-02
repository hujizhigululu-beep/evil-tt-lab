// Strict SVG subset: no scripts, HTML, CSS, external resources, event handlers or animation.
const ns='http://www.w3.org/2000/svg';
const tags=new Set('svg g rect circle ellipse line polyline polygon path text tspan defs linearGradient radialGradient stop clipPath mask title desc'.split(' '));
const attrs=new Set('id viewBox width height x y x1 x2 y1 y2 cx cy r rx ry fx fy fr d points fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-miterlimit opacity transform gradientUnits gradientTransform offset stop-color stop-opacity clip-path clip-rule clipPathUnits mask maskUnits maskContentUnits font-size font-family font-weight font-style text-anchor dominant-baseline letter-spacing dx dy rotate preserveAspectRatio'.split(' '));
export function safeSvg(source) {
  if(typeof source!=='string'||source.length>50000||/<!DOCTYPE|<!ENTITY|<\?/i.test(source)) throw Error('SVG 太大或包含不允许的声明');
  const doc=new DOMParser().parseFromString(source,'image/svg+xml');
  const root=doc.documentElement;
  if(root.localName!=='svg'||root.namespaceURI!==ns||doc.querySelector('parsererror')) throw Error('SVG 格式无效，需要 xmlns');
  const all=[root,...root.querySelectorAll('*')];
  if(all.length>1000) throw Error('SVG 元素过多');
  for(const node of all){
    if(node.namespaceURI!==ns||!tags.has(node.localName)) throw Error('不支持的 SVG 元素：'+node.localName);
    for(const a of [...node.attributes]){
      if(a.name==='xmlns'&&node===root&&a.value===ns) continue;
      if(a.namespaceURI||!attrs.has(a.name)) throw Error('不支持的 SVG 属性：'+a.name);
      if(/[\\\u0000-\u001f]/.test(a.value)||/url\s*\(/i.test(a.value)&&!/^url\(#[A-Za-z_][\w.-]*\)$/.test(a.value)||/https?:|data:|javascript:|@import/i.test(a.value)) throw Error('不支持外部资源或样式');
    }
  }
  // Serialize only the root and render in the browser's restricted image context.
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
}
