// Public page composition only. Removing a placement must never retire a component.
export const homeSections=['intro','about','source','work','explore','experience','type','writing','contact']
export const caseSections=['hero','role','screens','screens-b','screens-c','systems','files','stack','articles']

// Each project starts with the same set. Use the slug for one-off changes.
export const projectOverrides={
  fuzetea:['hero','vending',...caseSections.slice(1)],
  shipper:['hero','providers','role','systems','files','stack','articles'],
  outcall:['hero','role','systems','files','stack','articles'],
  puzzible:['hero','role','screens','systems','files','stack'],
  'copenhagen-airport':['hero','role','screens','systems','files','stack'],
  getpatched:['hero','releases','feed','terminal','systems','distribution','coverage','files','stack','companion']
}

// Apply Classic to entire archive families, including future entries, and three standalone pages.
const classicFamilies=['/blog/','/achievements/','/career/','/resume/']
export function isClassicArchive(path,code){
  return classicFamilies.some(prefix=>path.startsWith(prefix))||['P07','P09','P11'].includes(code)
}

// Omit optional archive blocks by project slug, e.g. {fuzetea:['video']}.
// Use ['example'] for the whole section. Keep its sample data in content/examples.json.
// 'practice' omits the project narrative and responsibilities, retaining tech and milestones.
export const omittedProjectBlocks={'copenhagen-airport':['practice']}
