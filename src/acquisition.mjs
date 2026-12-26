// Only opaque publication slots and public routes are compiled. No draft text, audience or accounts.
export function acquisitionMap({channels,entries},games,locales){
  const slugs=new Set(games.map(g=>g.slug));
  const output={};
  for(const [id,row] of Object.entries(entries)){
    const [source,country,lang,slug]=row;
    if(!/^[a-z]{1,15}_[0-9]{2,5}$/.test(id)||row.length!==4||!channels.includes(source)||
      !/^[a-z][a-z_]{0,21}$/.test(source)||!/^[A-Z]{2}$/.test(country)||
      !Object.hasOwn(locales,lang)||!slugs.has(slug)||!/^[a-z0-9-]{1,50}$/.test(slug)){
      throw new Error('Invalid acquisition slot '+id);
    }
    output[id]=row.join('/');
  }
  return output;
}
