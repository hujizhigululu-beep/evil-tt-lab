// Strict SVG subset: no scripts, HTML, CSS, external resources, event handlers; only bounded declarative SMIL animation.
const ns='http://www.w3.org/2000/svg';
const tags=new Set('svg g rect circle ellipse line polyline polygon path text tspan defs linearGradient radialGradient stop clipPath mask title desc'.split(' '));
const attrs=new Set('id viewBox width height x y x1 x2 y1 y2 cx cy r rx ry fx fy fr d points fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-miterlimit opacity transform gradientUnits gradientTransform offset stop-color stop-opacity clip-path clip-rule clipPathUnits mask maskUnits maskContentUnits font-size font-family font-weight font-style text-anchor dominant-baseline letter-spacing dx dy rotate preserveAspectRatio'.split(' '));

const animations=new Set(['animate','animateTransform','animateMotion','set']);
const targets=new Set('svg g rect circle ellipse line polyline polygon path text tspan stop'.split(' '));
const numeric=new Set('x y x1 x2 y1 y2 cx cy r rx ry width height dx dy opacity fill-opacity stroke-opacity stroke-width stroke-dashoffset font-size letter-spacing offset stop-opacity'.split(' '));
const paints=new Set(['fill','stroke','stop-color']);
const common=new Set('begin dur repeatCount fill restart'.split(' '));
const interpolation=new Set('values from to by calcMode keyTimes keySplines additive'.split(' '));
const numPattern=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const bounded=n=>numPattern.test(n)&&Number.isFinite(Number(n))&&Math.abs(Number(n))<=10000;
const numbers=s=>s.trim().split(/[\s,]+/);
const list=s=>s.split(';').map(v=>v.trim());
const fail=()=>{throw Error('动画参数超出允许范围或格式不受支持');};
function seconds(s){
  const m=/^(\d+(?:\.\d+)?|\.\d+)(ms|s|min)?$/.exec(s);
  if(!m)return NaN;
  return Number(m[1])*(m[2]==='ms'?.001:m[2]==='min'?60:1);
}
function pathValue(s){
  if(s.length>4000||!/^M/i.test(s.trim())||!/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(s))return false;
  const ns=s.match(/[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/gi)||[];
  return ns.length>0&&ns.length<=400&&ns.every(bounded);
}
function paint(s){
  if(/^(?:#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]{1,24})$/i.test(s))return true;
  const m=/^(?:rgba?|hsla?)\(([-+0-9.,% /]+)\)$/i.exec(s);
  return !!m&&m[1].length<=80&&m[1].match(/[+-]?(?:\d+(?:\.\d*)?|\.\d+)/g)?.every(bounded);
}
function animationValue(tag,attr,type,v){
  if(tag==='animateMotion')return numbers(v).length===2&&numbers(v).every(bounded);
  if(tag==='animateTransform'){
    const n=numbers(v),arity={translate:[1,2],scale:[1,2],rotate:[1,3],skewX:[1],skewY:[1]}[type];
    return !!arity&&arity.includes(n.length)&&n.every(bounded);
  }
  if(numeric.has(attr))return bounded(v.replace(/(?:px|%)$/,''));
  if(paints.has(attr))return paint(v);
  if(attr==='visibility')return ['visible','hidden','collapse'].includes(v);
  if(attr==='display')return ['inline','none','block'].includes(v);
  if(attr==='d')return pathValue(v);
  return false;
}
function checkAnimation(node){
  const tag=node.localName, parent=node.parentElement;
  if(!parent||!targets.has(parent.localName)||node.children.length||node.textContent.trim())fail();
  const get=k=>node.getAttribute(k),has=k=>node.hasAttribute(k);
  const allowed=new Set(common);
  if(tag!=='animateMotion'){allowed.add('attributeName');allowed.add('attributeType');}
  if(tag==='set')allowed.add('to');
  else for(const k of interpolation)allowed.add(k);
  if(tag==='animateTransform')allowed.add('type');
  if(tag==='animateMotion')for(const k of ['path','rotate','keyPoints'])allowed.add(k);
  for(const a of node.attributes){
    if(a.namespaceURI||!allowed.has(a.name)||a.value.length>8000||/[\\\u0000-\u001f]/.test(a.value))fail();
  }
  const attr=get('attributeName'),type=get('type');
  if(tag==='animateTransform'&&(attr!=='transform'||!['translate','scale','rotate','skewX','skewY'].includes(type)))fail();
  if(tag!=='animateTransform'&&tag!=='animateMotion'&&!numeric.has(attr)&&!paints.has(attr)&&!['visibility','display','d'].includes(attr))fail();
  if(has('attributeType')&&!['XML','auto','CSS'].includes(get('attributeType')))fail();
  if(has('begin')&&!(seconds(get('begin'))>=0&&seconds(get('begin'))<=120))fail();
  if(tag!=='set'||has('dur')){
    const d=seconds(get('dur')||'');
    if(!(d>=.25&&d<=120))fail();
  }
  if(has('repeatCount')&&get('repeatCount')!=='indefinite'&&!(bounded(get('repeatCount'))&&Number(get('repeatCount'))>0&&Number(get('repeatCount'))<=100))fail();
  if(has('fill')&&!['freeze','remove'].includes(get('fill')))fail();
  if(has('restart')&&!['always','whenNotActive','never'].includes(get('restart')))fail();
  if(has('calcMode')&&!['linear','discrete','paced','spline'].includes(get('calcMode')))fail();
  if(has('additive')&&!['replace','sum'].includes(get('additive')))fail();
  if(has('rotate')&&!['auto','auto-reverse'].includes(get('rotate'))&&!bounded(get('rotate')))fail();
  if(has('path')&&!pathValue(get('path')))fail();
  const vs=has('values')?list(get('values')):null;
  if(vs&&(vs.length<2||vs.length>60||['from','to','by','path'].some(has)))fail();
  if(has('path')&&['from','to','by'].some(has))fail();
  if(tag==='set'&&!has('to'))fail();
  if(tag!=='set'&&!vs&&!has('path')&&!has('to')&&!has('by'))fail();
  for(const v of [...(vs||[]),...['from','to','by'].filter(has).map(k=>get(k).trim())]){
    if(!animationValue(tag,attr,type,v))fail();
  }
  const fraction=v=>bounded(v)&&Number(v)>=0&&Number(v)<=1;
  const times=has('keyTimes')?list(get('keyTimes')):null;
  if(times&&(times.length<2||times.length>60||!times.every(fraction)||Number(times[0])!==0||times.some((v,i)=>i>0&&Number(v)<Number(times[i-1]))))fail();
  if(times&&vs&&times.length!==vs.length)fail();
  if(has('keyPoints')){
    const p=list(get('keyPoints'));
    if(!times||p.length!==times.length||!p.every(fraction))fail();
  }
  if(has('keySplines')){
    const splines=list(get('keySplines'));
    if(splines.length>59||!splines.every(v=>numbers(v).length===4&&numbers(v).every(fraction)))fail();
    if(times&&splines.length!==times.length-1)fail();
  }
}
export function prepareSvg(source){
  if(typeof source!=='string'||source.length>50000||/<!DOCTYPE|<!ENTITY|<\?/i.test(source))throw Error('SVG 太大或包含不允许的声明');
  const doc=new DOMParser().parseFromString(source,'image/svg+xml'),root=doc.documentElement;
  if(root.localName!=='svg'||root.namespaceURI!==ns||doc.querySelector('parsererror'))throw Error('SVG 格式无效，需要 xmlns');
  const all=[root,...root.querySelectorAll('*')],motion=[];
  if(all.length>1000)throw Error('SVG 元素过多');
  for(const node of all){
    if(node.namespaceURI!==ns)throw Error('不支持的 SVG 命名空间');
    if(animations.has(node.localName)){checkAnimation(node);motion.push(node);if(motion.length>32)throw Error('单图最多 32 个动画元素');continue;}
    if(!tags.has(node.localName))throw Error('不支持的 SVG 元素：'+node.localName);
    for(const a of node.attributes){
      if(a.name==='xmlns'&&node===root&&a.value===ns)continue;
      if(a.namespaceURI||!attrs.has(a.name))throw Error('不支持的 SVG 属性：'+a.name);
      if(/[\\\u0000-\u001f]/.test(a.value)||/url\s*\(/i.test(a.value)&&!/^url\(#[A-Za-z_][\w.-]*\)$/.test(a.value)||/https?:|data:|javascript:|@import/i.test(a.value))throw Error('不支持外部资源或样式');
    }
  }
  const serialize=()=> 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
  const src=serialize();
  for(const node of motion)node.remove();
  return {src,still:motion.length?serialize():src,animated:motion.length>0};
}
export function safeSvg(source){return prepareSvg(source).src;}
