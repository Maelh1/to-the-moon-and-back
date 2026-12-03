(function () {
  'use strict';

  // Seule source de vérité : le 25 mai 2021 à 16 h, heure de Paris.
  var DEBUT = new Date('2021-05-25T16:00:00+02:00');

  var ALLER_RETOUR_KM = 768800;
  var MODES = {
    fusee: {
      heures: 195.3, // durée de la mission Apollo 11
      duree: '8 j 3 h',
      intro: 'En fusée, comme Apollo 11, sans jamais rester plus d’une seconde au sol.'
    },
    pulsar: {
      heures: ALLER_RETOUR_KM / 130, // 130 km/h, sans pause
      duree: '246 j 10 h',
      intro: 'Dans la Nissan Pulsar blanche, sans jamais s’arrêter, même pas pour faire le plein.'
    }
  };

  // Desperate Housewives : 8 saisons, 180 épisodes de 43 min.
  var SAISONS = [23, 24, 23, 17, 24, 23, 23, 23];
  var EPISODE_MIN = 43;
  var INTEGRALE_MIN = 180 * EPISODE_MIN;

  var mode = 'fusee';

  // ---------- Format des nombres (toujours tronqués, jamais arrondis) ----------

  var formats = {};
  function nf(decimales) {
    if (!formats[decimales]) {
      formats[decimales] = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
      });
    }
    return formats[decimales];
  }
  function entier(n) {
    return nf(0).format(Math.floor(n));
  }
  function tronque(n, decimales) {
    var p = Math.pow(10, decimales);
    return nf(decimales).format(Math.floor(n * p) / p);
  }
  function deuxChiffres(n) {
    return String(n).padStart(2, '0');
  }
  function ordinalMasculin(n) {
    return n === 1 ? '1er' : n + 'e';
  }
  function ordinalFeminin(n) {
    return n === 1 ? '1re' : n + 'e';
  }

  // ---------- DOM ----------

  function el(id) {
    return document.getElementById(id);
  }
  function ecrire(noeud, texte) {
    if (noeud.textContent !== texte) noeud.textContent = texte;
  }

  var dom = {
    ans: el('c-ans'),
    mois: el('c-mois'),
    jours: el('c-jours'),
    heures: el('c-heures'),
    minutes: el('c-minutes'),
    secondes: el('c-secondes'),
    lAns: el('l-ans'),
    lJours: el('l-jours'),
    lHeures: el('l-heures'),
    lMinutes: el('l-minutes'),
    lSecondes: el('l-secondes'),
    tJours: el('t-jours'),
    tHeures: el('t-heures'),
    tSecondes: el('t-secondes'),
    modeIntro: el('mode-intro'),
    trajetDuree: el('trajet-duree'),
    trajetNombre: el('trajet-nombre'),
    trajetStatut: el('trajet-statut'),
    nous: el('nous'),
    dhIntegrales: el('dh-integrales'),
    dhEpisodes: el('dh-episodes'),
    dhMaintenant: el('dh-maintenant'),
    eqLunes: el('eq-lunes'),
    eqTrajets: el('eq-trajets'),
    eqBattements: el('eq-battements')
  };
  var boutons = document.querySelectorAll('.mode');

  // ---------- Décomposition calendaire (heure locale) ----------

  function ecartCalendaire(maintenant) {
    if (maintenant < DEBUT) {
      return { ans: 0, mois: 0, jours: 0, heures: 0, minutes: 0, secondes: 0 };
    }
    var ans = maintenant.getFullYear() - DEBUT.getFullYear();
    var mois = maintenant.getMonth() - DEBUT.getMonth();
    var jours = maintenant.getDate() - DEBUT.getDate();
    var heures = maintenant.getHours() - DEBUT.getHours();
    var minutes = maintenant.getMinutes() - DEBUT.getMinutes();
    var secondes = maintenant.getSeconds() - DEBUT.getSeconds();

    if (secondes < 0) { secondes += 60; minutes -= 1; }
    if (minutes < 0) { minutes += 60; heures -= 1; }
    if (heures < 0) { heures += 24; jours -= 1; }
    if (jours < 0) {
      // On emprunte le nombre de jours du mois précédent.
      jours += new Date(maintenant.getFullYear(), maintenant.getMonth(), 0).getDate();
      mois -= 1;
    }
    if (mois < 0) { mois += 12; ans -= 1; }

    return { ans: ans, mois: mois, jours: jours, heures: heures, minutes: minutes, secondes: secondes };
  }

  function pluriel(valeur, un, plusieurs) {
    return valeur > 1 ? plusieurs : un;
  }

  // ---------- Rendu ----------

  function rendre() {
    var maintenant = new Date();
    var sec = Math.max(0, (maintenant - DEBUT) / 1000);
    var minutes = sec / 60;
    var heures = sec / 3600;
    var jours = sec / 86400;

    // Compteur
    var e = ecartCalendaire(maintenant);
    ecrire(dom.ans, String(e.ans));
    ecrire(dom.mois, String(e.mois));
    ecrire(dom.jours, String(e.jours));
    ecrire(dom.heures, deuxChiffres(e.heures));
    ecrire(dom.minutes, deuxChiffres(e.minutes));
    ecrire(dom.secondes, deuxChiffres(e.secondes));
    ecrire(dom.lAns, pluriel(e.ans, 'AN', 'ANS'));
    ecrire(dom.lJours, pluriel(e.jours, 'JOUR', 'JOURS'));
    ecrire(dom.lHeures, pluriel(e.heures, 'HEURE', 'HEURES'));
    ecrire(dom.lMinutes, pluriel(e.minutes, 'MINUTE', 'MINUTES'));
    ecrire(dom.lSecondes, pluriel(e.secondes, 'SECONDE', 'SECONDES'));
    ecrire(dom.tJours, entier(jours));
    ecrire(dom.tHeures, entier(heures));
    ecrire(dom.tSecondes, entier(sec));

    // To the moon & back
    var m = MODES[mode];
    var allersRetours = heures / m.heures;
    var n = Math.floor(allersRetours);
    var frac = allersRetours - n;
    var aller = frac < 0.5;
    var position = aller ? frac * 2 : 2 - frac * 2;

    ecrire(dom.modeIntro, m.intro);
    ecrire(dom.trajetDuree, m.duree);
    ecrire(dom.trajetNombre, tronque(allersRetours, 2));
    dom.nous.style.left = (position * 100).toFixed(2) + '%';
    ecrire(
      dom.trajetStatut,
      'Le ' + ordinalMasculin(n + 1) + ' aller-retour est en cours : ' +
        (aller ? 'on est en route vers la Lune' : 'on est sur le chemin du retour') +
        ', à ' + entier(frac * 100) + ' % du trajet.'
    );

    // Desperate Housewives
    var reste = minutes % INTEGRALE_MIN;
    var idx = Math.floor(reste / EPISODE_MIN);
    var saison = 1;
    for (var i = 0; i < SAISONS.length; i++) {
      if (idx < SAISONS[i]) { saison = i + 1; break; }
      idx -= SAISONS[i];
    }
    var episode = idx + 1;
    var minuteEpisode = Math.floor(reste % EPISODE_MIN) + 1;
    var integraleEnCours = Math.floor(minutes / INTEGRALE_MIN) + 1;

    ecrire(dom.dhIntegrales, tronque(minutes / INTEGRALE_MIN, 1));
    ecrire(dom.dhEpisodes, entier(minutes / EPISODE_MIN));
    ecrire(
      dom.dhMaintenant,
      'À cet instant précis, on serait devant la saison ' + saison +
        ', épisode ' + episode + ', minute ' + minuteEpisode +
        ', de notre ' + ordinalFeminin(integraleEnCours) + ' intégrale.'
    );

    // Autrement dit
    ecrire(dom.eqLunes, entier(jours / 29.53));
    ecrire(dom.eqTrajets, entier(heures / 1.5));
    ecrire(dom.eqBattements, entier(sec * 70 / 60 * 2));
  }

  // ---------- Sélecteur de mode ----------

  function choisir(nouveau) {
    if (!MODES[nouveau]) return;
    mode = nouveau;
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].setAttribute('aria-pressed', boutons[i].dataset.mode === mode ? 'true' : 'false');
    }
    rendre();
  }

  for (var i = 0; i < boutons.length; i++) {
    boutons[i].addEventListener('click', function () {
      choisir(this.dataset.mode);
    });
  }

  rendre();
  setInterval(rendre, 1000);
})();
