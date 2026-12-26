// Distinguish Spanish storefront and activation questions from Latin American market copy.
const checks={
 '7-days-to-die':'¿Tu plataforma admite esta clave de 7 Days to Die? Comprueba la tienda de activación, la región de la cuenta y la edición antes de pagar desde España.',
 'age-of-empires-iii-definitive-edition':'Age of Empires III Definitive Edition. Identifica el juego base y revisa por separado las expansiones y el país de activación de la clave.',
 'arma-3':'Para jugar a Arma 3 con tu grupo, contrasta la edición con los contenidos que requiere su servidor y comprueba si el código se activa en España.',
 'clair-obscur-expedition-33':'Clair Obscur Expedition 33. Antes de elegir una clave revisa la plataforma, los extras de la edición y los idiomas disponibles para texto y voces.',
 'dark-souls-ii-scholar-of-the-first-sin':'¿Es la edición Scholar of the First Sin de Dark Souls II? Contrasta el nombre completo, la plataforma y la región de activación antes de comprar.',
 'destiny-rising':'Destiny Rising para móviles. Verifica el personaje, la región del servidor y la cantidad que indica la tienda antes de elegir una recarga en España.',
 'no-mans-sky':'No Man’s Sky. Comprueba si recibes una clave para tu tienda de PC o para consola, la región de activación y el importe final en euros.',
 'octopath-traveler':'Octopath Traveler. Distingue la entrega original de la segunda parte y verifica la plataforma y los idiomas de la edición que vas a activar.',
 'phantom-blade-zero':'Phantom Blade Zero. Comprueba la fecha de entrega de la clave, si el anuncio es una reserva y cuándo admite la activación en España.',
 'rainbow-six-mobile':'Rainbow Six Mobile. Confirma que la ficha corresponde a la versión móvil y a tu región antes de comparar la moneda y los gastos de la recarga.',
 'ready-or-not':'Ready or Not. Distingue la licencia del juego de los complementos y revisa la plataforma y las condiciones de devolución antes de revelar el código.',
 'soulmask':'Soulmask. Revisa si la clave corresponde al juego o a contenido adicional y comprueba la región y la compatibilidad con tu plataforma.',
 'wardogs':'WARDOGS. Verifica la disponibilidad de la clave, la fecha de entrega y la región de activación antes de confirmar una reserva desde España.'
};
export const esCheck=(l,g)=>l==='es-es'?checks[g.slug]||'':'';
