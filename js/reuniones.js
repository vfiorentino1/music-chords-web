const list = document.getElementById('setlistSongs');
const count = document.getElementById('setlistCount');

async function loadReuniones() {
  try {
    const fetchJSON = async path => {
      const response = await fetch(`${path}?v=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('No se pudo cargar ' + path);
      return response.json();
    };
    const [catalog, ids] = await Promise.all([
      fetchJSON('songs/songs.json'),
      fetchJSON('setlists/reuniones.json')
    ]);
    if (!Array.isArray(catalog) || !Array.isArray(ids) || ids.some(id => typeof id !== 'string')) {
      throw new Error('Formato de lista inválido');
    }
    const byId = new Map(catalog.map(song => [song.id, song]));
    const uniqueIds = [...new Set(ids)];
    const songs = uniqueIds.map(id => byId.get(id)).filter(Boolean);
    if (songs.length !== uniqueIds.length) throw new Error('La lista contiene referencias no disponibles');
    count.textContent = songs.length === 1 ? '1 canción' : `${songs.length} canciones`;
    list.replaceChildren();
    if (!songs.length) {
      const empty = document.createElement('p');
      empty.className = 'setlist-empty';
      empty.textContent = 'Todavía no hay canciones en esta lista.';
      list.append(empty);
      return;
    }
    for (const song of songs) {
      const card = document.createElement('a');
      card.className = 'song-card';
      card.href = 'reader.html?' + new URLSearchParams({ song: song.id, setlist: 'reuniones' });
      const title = document.createElement('strong');
      title.textContent = song.title;
      const detail = document.createElement('span');
      detail.textContent = song.artist + (song.key ? ' · Tono ' + song.key : '');
      card.append(title, detail);
      list.append(card);
    }
  } catch {
    count.textContent = '';
    list.replaceChildren();
    const error = document.createElement('p');
    error.className = 'error';
    error.textContent = 'No se pudo cargar la lista. Volvé a intentarlo.';
    list.append(error);
  }
}
loadReuniones();
