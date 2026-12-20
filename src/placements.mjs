// Public page composition only. Removing a placement must never retire a component.
export const homeSections=['intro','about','source','work','explore','experience','type','writing','journey','contact']
export const caseSections=['hero','role','screens','screens-b','screens-c','systems','journey','files','details','articles']

// Each project starts with the same set. Use the slug for one-off changes.
export const projectOverrides={}

// Classic heading and collection (or reading layout for a detail page).
export const classicArchives=['P05','P06','P07','P08','P09','P10','P11']

// Omit optional archive blocks by project slug, e.g. {fuzetea:['video']}.
// Use ['example'] for the whole section. Keep its sample data in content/examples.json.
// 'practice' omits the project narrative and responsibilities, retaining tech and milestones.
export const omittedProjectBlocks={'copenhagen-airport':['practice']}
