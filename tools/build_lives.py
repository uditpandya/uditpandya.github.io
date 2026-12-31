"""Makes projects/lives-end-to-end/people.json from the Pantheon 2020 list of well-known people (CC BY-SA 4.0, pantheon.world).
Run: python3 tools/build_lives.py path/to/person_2020_update.csv.bz2   (needs pandas)"""
import json, sys
from pathlib import Path
import pandas as pd

FIELDS = {
    'science': 'PHYSICIST CHEMIST BIOLOGIST ASTRONOMER PHYSICIAN GEOLOGIST GEOGRAPHER ANTHROPOLOGIST ARCHAEOLOGIST PSYCHOLOGIST MATHEMATICIAN STATISTICIAN COMPUTER_SCIENTIST',
    'making': 'INVENTOR ENGINEER ARCHITECT', 'words': 'WRITER HISTORIAN LINGUIST PHILOSOPHER', 'music': 'COMPOSER MUSICIAN SINGER CONDUCTOR DANCER',
    'art': 'PAINTER SCULPTOR PHOTOGRAPHER ARTIST', 'journeys': 'EXPLORER ASTRONAUT PILOT MOUNTAINEER', 'change': 'SOCIAL_ACTIVIST'}
# explorers and campaigners are picked by hand: those lists also hold conquerors, slavers, spies and gangsters
KEEP = set('''Pytheas;Zhang Qian;Xuanzang;Erik the Red;Leif Erikson;Benjamin of Tudela;Yaqut al-Hamawi;Marco Polo;Ibn Battuta;Ma Huan;Zheng He;Niccolò de' Conti;Bartolomeu Dias;Juan Sebastián Elcano;Antonio Pigafetta;Willem Barentsz;William Adams;Evliya Çelebi;Semyon Dezhnev;Jean Chardin;Vitus Bering;Charles Marie de La Condamine;James Cook;Louis Antoine de Bougainville;Jeanne Baret;Horace Bénédict de Saussure;George Vancouver;Alexander Mackenzie;William Clark;Meriwether Lewis;Sacagawea;Matthew Flinders;Lady Hester Stanhope;Giovanni Battista Belzoni;Fabian Gottlieb von Bellingshausen;James Clark Ross;René Caillié;Robert FitzRoy;David Livingstone;Heinrich Barth;Isabella Bird;Alexandrine Tinné;John Muir;Edward Whymper;Joshua Slocum;Adolf Erik Nordenskiöld;Fridtjof Nansen;Otto Sverdrup;Salomon August Andrée;Mary Kingsley;Jean-Baptiste Charcot;Robert Falcon Scott;Roald Amundsen;Ernest Shackleton;Roy Chapman Andrews;George Mallory;Richard E. Byrd;Freya Stark;Amelia Earhart;Amy Johnson;Jacques Cousteau;Sabiha Gökçen;Tenzing Norgay;Thor Heyerdahl;Edmund Hillary;John Glenn;Alan Shepard;Gus Grissom;Vladimir Komarov;Neil Armstrong;John Young;Ed White;Alan Bean;Gene Cernan;Yuri Gagarin;Alexei Leonov;Junko Tabei;Johann Heinrich Pestalozzi;Toussaint Louverture;Olympe de Gouges;Robert Owen;Flora Tristan;Susan B. Anthony;Henry Dunant;Bertha von Suttner;Emmeline Pankhurst;Jane Addams;José Rizal;Emily Greene Balch;Mahatma Gandhi;Kasturba Gandhi;Huda Sha'arawi;Helen Keller;Eleanor Roosevelt;René Cassin;Dominique Pire;Irena Sendler;Rosa Parks;Nelson Mandela;Martin Luther King Jr.;Gerald Durrell;Harriet Tubman;Frederick Douglass;Sojourner Truth;Mother Teresa'''.split(';'))
# left out: people who took part in atrocities or built a name on hate; people known for harming others; and people whose dates, or existence, are legend
DROP = set('''Karl Brandt;Josef Mengele;Aribert Heim;Shirō Ishii;Albert Speer;Fritz Todt;Dietrich Eckart;Carl Schmitt;Martin Heidegger;Philipp Lenard;Johannes Stark;Julius Evola;Knut Hamsun;Louis-Ferdinand Céline;Ezra Pound;Gabriele D'Annunzio;Filippo Tommaso Marinetti;Wernher von Braun;Willy Messerschmitt;Paula Hitler;Traudl Junge;Trofim Lysenko;Svetlana Alliluyeva;Alexandra Feodorovna;Baroness Mary Vetsera;Mata Hari;Henrik, Prince Consort of Denmark;Anatoly Dyatlov;Alexei Kosygin;Édouard-Henri Avril;Fritz Haber;Emil Nolde;Konrad Lorenz;Adolf Butenandt;Alexis Carrel;Roger Garaudy;Louis Althusser;William S. Burroughs;Paul Gauguin;Henri Charrière;Alfred Kinsey;Wilhelm Reich;Zecharia Sitchin;Alain Robbe-Grillet;Chuck Berry;Sayyid Qutb;Ernst Jünger;Arthur de Gobineau;Houston Stewart Chamberlain;Marquis de Sade;Leopold von Sacher-Masoch;Carlo Gesualdo;Benvenuto Cellini;Francis Galton;Rudolf Steiner;Carlos Castaneda;Mircea Eliade;Emil Cioran;Herbert von Karajan;Wilhelm Furtwängler;Carl Orff;Hans Asperger;Leni Riefenstahl;Lys Assia;William McMaster Murdoch;Gerda Wegener;Lili Elbe;Princess Marie Bonaparte;William James Sidis;Hans Albert Einstein;Theo van Gogh;Jeanne Hébuterne;Alma Mahler;Milena Jesenská;Georges Bataille;Michel Foucault;Jean Genet;Balthus;Jimmy Savile;Vlad;Nostradamus;Alessandro Cagliostro;Christopher Columbus;
Homer;Valmiki;Vyasa;Sun Tzu;Sushruta;Merit-Ptah;Amenhotep, son of Hapu;Lü Dongbin;Bodhidharma;Campaspe;Eunus;Gaius Julius Civilis;Simon bar Kokhba;Pompeia Plotina;Babak Khorramdin;Al-Mu'tazz;Mukhtar al-Thaqafi;Mazdak;Shammai;Polycarp;Arius;Nestorius;Cyril of Alexandria;Ja'far al-Sadiq;Hasan al-Basri;Ibn Sirin;Ahmad ibn Hanbal;Al-Waqidi;Ibn Ishaq;Widukind;Radegund;Lady Godiva;Mansur Al-Hallaj;Al-Ash'ari;Appius Claudius Caecus;Marcus Valerius Messalla Corvinus;Yan Hui;Merlin;Guan Zhong;Muhammad ibn Abd al-Wahhab;Theodore Kaczynski;Jean-Paul Marat'''.replace('\n', '').split(';'))
BAR = [(-900, 1000, 66), (1000, 1400, 64), (1400, 1700, 69), (1700, 1800, 71), (1800, 1870, 74), (1870, 1941, 75)]
LONGEST = lambda b: 104 if b >= 1800 else 92 if b >= 1000 else 86  # beyond this an old date is more likely a mistake than a marvel

def main(path):
    d = pd.read_csv(path, low_memory=False); of = {o.replace('_', ' '): f for f, v in FIELDS.items() for o in v.split()}
    d = d[(d.is_group != True) & d.birthyear.notna() & d.deathyear.notna() & (d.alive != True) & d.occupation.isin(of)].copy()  # nobody living
    d['f'] = d.occupation.map(of); d['b'] = d.birthyear.astype(int); d['e'] = d.deathyear.astype(int); age = d.e - d.b; d = d[(age >= 18) & (age <= d.b.map(LONGEST))]
    d = d[~d.name.isin(DROP) & ~d.name.str.startswith('Pope ') & ~d.name.str.startswith('Saint ')]; hand = d.f.isin(['journeys', 'change'])
    ok = pd.Series(False, d.index)
    for a, b, h in BAR: ok |= (d.b >= a) & (d.b < b) & (d.hpi >= h)
    d = d[(hand & d.name.isin(KEEP)) | (~hand & ok)].sort_values(['b', 'hpi']).drop_duplicates('name', keep='last')
    jobs = sorted(d.occupation.unique()); lands = sorted(d.bplace_country.dropna().unique()); rows = [[n, int(b), int(e), jobs.index(o), round(float(h)), lands.index(c) if isinstance(c, str) else -1] for n, b, e, o, h, c in zip(d.name, d.b, d.e, d.occupation, d.hpi, d.bplace_country)]
    for r in rows:
        if r[0] == 'Isaac Newton': r[2] = 1727  # by today's calendar
    rows.append(['Cleopatra', -69, -30, len(jobs), 95, lands.index('Egypt')]); rows.sort(key=lambda r: r[1])
    out = {'jobs': [j.lower() for j in jobs] + ['queen'], 'fields': [of[j] for j in jobs] + ['change'], 'lands': lands, 'people': rows}
    Path(__file__).resolve().parent.parent.joinpath('projects/lives-end-to-end/people.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(rows), 'people'); return out

if __name__ == '__main__': main(sys.argv[1])
