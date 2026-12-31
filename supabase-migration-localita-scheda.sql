alter table public.locations add column if not exists foto_url text;
alter table public.locations add column if not exists descrizione text;
alter table public.locations add column if not exists punti_interesse text;
alter table public.locations add column if not exists lat double precision;
alter table public.locations add column if not exists lng double precision;
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/09/Calatafimi-Segesta-citta-Visit-Belice-1-1080x1080.jpg', descrizione='Borgo collinare dell''agro segestano, segnato da influenze greche, romane, arabe, normanne e spagnole. È legato alla civiltà elima, al Parco archeologico di Segesta e alla battaglia garibaldina del 15 maggio 1860.', punti_interesse='Parco Archeologico di Segesta
Castello Eufemio
Pianto Romano
Chiesa Madre di San Silvestro Papa
Chiesa di San Michele Arcangelo
Museo Etno-Antropologico', lat=37.913, lng=12.862, updated_at=now() where comune='Calatafimi-Segesta';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Caltabellotta-12-1080x1080.jpg', descrizione='Centro montano su uno sperone roccioso a circa 950 metri, dominato dal castello normanno della Sibilla. La sua posizione strategica lo ha reso protagonista millenario del territorio tra i fiumi Belice e Platani.', punti_interesse='Castello di Caltabellotta
Museo civico di Caltabellotta
Santuario di Montevergine
Chiesa Rupestre della Pietà
Eremo di San Pellegrino
Basilica Cattedrale di Maria Santissima Assunta', lat=37.577, lng=13.213, updated_at=now() where comune='Caltabellotta';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/08/Campobello4.jpg', descrizione='Cittadina su una piana a circa 100 metri sul mare, tra spiagge mediterranee, centro storico seicentesco e testimonianze greche. Nel suo territorio si trovano le Cave di Cusa, legate ai templi di Selinunte.', punti_interesse='Cave di Cusa
Torre dell''Orologio
Torretta Granitola
Torre di Tre Fontane
Chiesa di Maria Santissima Assunta
Chiesa San Clemente', lat=37.632, lng=12.735, updated_at=now() where comune='Campobello di Mazara';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/11/Castelvetrano4.jpg', descrizione='Centro principale dell''entroterra belicino, tra colline e costa sabbiosa di Triscina e Marinella. Unisce templi di Selinunte, patrimonio storico, mare ed enogastronomia, con la Nocellara del Belice tra le eccellenze.', punti_interesse='Parco Archeologico di Selinunte
Museo Selinuntino
Teatro Selinus
Chiesa di San Domenico
Chiesa Madre
Marinella e Triscina di Selinunte', lat=37.678, lng=12.793, updated_at=now() where comune='Castelvetrano';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Contessa3-1080x1080.jpg', descrizione='Kundisa, borgo arbëresh alle falde del monte Genuardo, conserva identità etnica, linguistica e religiosa peculiare. Colline e vigneti caratterizzano un territorio noto anche per i vini Contessa Entellina DOC.', punti_interesse='Chiesa di Maria SS. della Favara
Chiesa delle Anime Sante
Abbazia Santa Maria del Bosco
Monte Genuardo
Vigneti di Contessa Entellina', lat=37.735, lng=13.272, updated_at=now() where comune='Contessa Entellina';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Gibellina4-1080x1080.jpg', descrizione='Città nuova ricostruita dopo il terremoto del 1968 e trasformata in museo a cielo aperto, con opere di artisti e architetti internazionali. A Gibellina Vecchia, il Grande Cretto di Burri custodisce la memoria.', punti_interesse='Grande Cretto di Alberto Burri
Stella di Pietro Consagra
Baglio Di Stefano
Museo delle Trame Mediterranee
Museo d''Arte Contemporanea L. Corrao
Torre civica di Alessandro Mendini', lat=37.808, lng=12.875, updated_at=now() where comune='Gibellina';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Menfi4-scaled-1080x1080.jpg', descrizione='Tra le valli del Belice e del Carboj, a pochi chilometri dal mare, Menfi unisce dieci chilometri di costa sabbiosa, dune, vigneti e storia antica legata all''antica Inico.', punti_interesse='Porto Palo di Menfi
Spiaggia delle Solette
Torre Anticorsara a Porto Palo
Reperti di Montagnoli
Palazzo Pignatelli
Chiesa Madre Sant''Antonio da Padova', lat=37.599, lng=12.968, updated_at=now() where comune='Menfi';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Montevago3.jpg', descrizione='Borgo affacciato sulla Valle del Belice, segnato dal terremoto del 1968 e dalla memoria della vecchia Chiesa Madre. Agrumi, uva, olive, fichidindia e sorgenti termali caratterizzano territorio e tradizioni.', punti_interesse='Vecchia Chiesa Madre dei Santi Pietro e Paolo
Grotta dei Personaggi
Bosco Magaggiaro
Terme di Montevago
Percorsi Visivi', lat=37.71, lng=12.995, updated_at=now() where comune='Montevago';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Partanna3-1080x1080.jpg', descrizione='Città collinare tra i fiumi Modione e Belice, con origini paleolitiche e neolitiche documentate in Contrada Stretto. Casale arabo in origine, fu a lungo legata alla famiglia Grifeo e al suo castello.', punti_interesse='Castello Grifeo
Parco Archeologico dello Stretto
Museo regionale di Preistoria del Belìce
Chiesa del Purgatorio
Campanile di San Francesco
Chiesa Madre', lat=37.723, lng=12.884, updated_at=now() where comune='Partanna';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Poggioreale3-1080x1080.jpg', descrizione='Centro agricolo fondato nel Seicento tra colline e vigneti. Il vecchio abitato, distrutto dal terremoto del 1968, resta una città fantasma di forte impatto, mentre il nuovo paese ospita Piazza Elimo.', punti_interesse='Ruderi di Poggioreale Antica
Piazza Elimo
Museo Etno-antropologico
Colline e vigneti di Poggioreale', lat=37.76, lng=12.97, updated_at=now() where comune='Poggioreale';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/WhatsApp-Image-2026-08-04-at-17.37.40-1080x1080.jpeg', descrizione='Piccolo centro collinare nella valle del Belice, distrutto dal terremoto del 1968. Ruderi del castello e della Chiesa Madre testimoniano il passato; i vigneti e il Salaparuta DOC ne definiscono l''economia.', punti_interesse='Ruderi di Salaparuta Antica
Castello di Salaparuta
Chiesa Madre / Matrice Vecchia
Convento di Salaparuta
Cuore di Gesù', lat=37.758, lng=12.978, updated_at=now() where comune='Salaparuta';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Salemi1-1080x1080.jpg', descrizione='Città arabo-medievale tra vigneti e uliveti, sviluppata intorno al castello normanno-svevo. Nel 1860 Garibaldi la proclamò per un giorno capitale d''Italia; oggi è tra i Borghi più belli d''Italia.', punti_interesse='Castello di Salemi
Piazza della Dittatura
Palazzo dei Musei
Museo del Pane Rituale
Area Archeologica e Basilica Paleocristiana di San Miceli
Antico Duomo di San Nicola di Bari', lat=37.817, lng=12.802, updated_at=now() where comune='Salemi';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Sambuca3-1080x1080.jpg', descrizione='Antica Sambuca Zabut di origine araba, tra Agrigento, Palermo e Trapani. Quartiere saraceno, palazzi, chiese e musei ne fanno uno dei borghi più belli d''Italia, eletto Borgo dei Borghi 2016.', punti_interesse='Quartiere arabo
Lago Arancio
Area Archeologica di Monte Adranone
Palazzo Panitteri
Teatro Comunale L''Idea
Santuario Maria SS. dell''Udienza', lat=37.648, lng=13.11, updated_at=now() where comune='Sambuca di Sicilia';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/Sanda-Margherita4.jpg', descrizione='Borgo tra colline di grano, viti, ulivi e fichidindia, fondato nel 1572. È la città del Gattopardo, legata ai Filangeri e a Giuseppe Tomasi di Lampedusa, che vi soggiornò a lungo.', punti_interesse='Palazzo Filangeri Cutò
Villa del Gattopardo
Museo del Gattopardo
Museo della Memoria
Villa Comunale', lat=37.693, lng=13.03, updated_at=now() where comune='Santa Margherita di Belìce';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/07/SNinfa3-1080x816.jpg', descrizione='Paese fondato nel 1606 e colpito dal terremoto del 1968, noto per la Grotta di Santa Ninfa, la più estesa e interessante tra le cavità dell''altopiano carsico locale.', punti_interesse='Grotte di Santa Ninfa
Centro Esplora Ambiente
Castello di Rampinzeri
Museo dell''Emigrazione
Museo Nino Cordio
Parco Naturavventura Finestrelle', lat=37.77, lng=12.882, updated_at=now() where comune='Santa Ninfa';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/08/Sciacca7.jpg', descrizione='Antica città marinara tra Selinunte, Valle dei Templi e Valle del Belice, con radici greche e arabe. Carnevale, ceramica, maioliche, corallo, terme e porto ne definiscono l''identità.', punti_interesse='Castello dei conti Luna
Museo del Carnevale di Sciacca
Palazzo Steripinto
Basilica di San Calogero
Capo San Giorgio
Chiesa di Sant''Agostino', lat=37.507, lng=13.084, updated_at=now() where comune='Sciacca';
update public.locations set foto_url='https://www.visitbelice.it/wp-content/uploads/2022/10/Vita4-1080x1080.jpg', descrizione='Piccolo borgo alle falde del Monte Baronia, tra i più alti della provincia di Trapani dopo Erice. Murales, tradizioni religiose e pani rituali di Tagliavia e San Giuseppe ne raccontano l''identità.', punti_interesse='Murales di Vita
Bosco Baronia
Chiesa della Madonna di Tagliavia
Palazzo Leone-Daidone
Le Fontane
Centro storico di Vita', lat=37.873, lng=12.828, updated_at=now() where comune='Vita';
update public.locations set lat=37.583, lng=12.825, descrizione='Borgo marinaro di Castelvetrano affacciato sul Parco Archeologico di Selinunte, tra templi greci, porto, spiagge e ristorazione di mare.', punti_interesse='Parco Archeologico di Selinunte
Acropoli e templi
Porto di Selinunte
Spiaggia di Marinella
Cave di Cusa' where name='Castelvetrano Selinunte';
update public.locations set lat=37.585, lng=12.765, descrizione='Frazione balneare di Castelvetrano con lunga spiaggia sabbiosa, dune e ricettività diffusa, porta occidentale verso Selinunte e le Cave di Cusa.', punti_interesse='Spiaggia di Triscina
Dune costiere
Cave di Cusa
Parco Archeologico di Selinunte' where name='Castelvetrano Triscina';
select name,comune,foto_url is not null as foto,descrizione is not null as descrizione,punti_interesse is not null as poi,lat,lng from public.locations order by name;
