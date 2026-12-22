// Public page composition only. Removing a placement must never retire a component.
export const homeSections=['intro','about','source','work','explore','experience','type','writing','contact']
export const caseSections=['hero','role','screens','screens-b','screens-c','systems','stack','journey','files','articles']

// Each project starts with the same set. Use the slug for one-off changes.
export const projectOverrides={
  shipper:['hero','providers','role','systems','stack','files','articles'],
  outcall:['hero','role','systems','stack','files','articles'],
  puzzible:['hero','role','screens','systems','stack','files'],
  'copenhagen-airport':['hero','role','screens','systems','stack','files'],
  getpatched:['hero','releases','feed','terminal','systems','stack','distribution','coverage','files','companion']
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
