// Juegos del catálogo, en el orden de la pantalla "Elige un juego". Todos usan las preguntas del tema elegido.
//   runner: true   es Trivia Runner (este repo); el resto son páginas de games/<file>
//   players        cómo se juega (se muestra en la tarjeta)
export const GAMES = [
  { id: "trivia-runner", runner: true, name: "Trivia Runner", emoji: "🏃", players: "1 jugador",
    pitch: "Corre solo por niveles con obstáculos y responde las preguntas de los portales." },
  { id: "chispa-corre", file: "chispa-corre.html", name: "Chispa Corre", emoji: "⚡", players: "1 jugador",
    pitch: "Carrera sin fin en carriles: pásate al carril de la respuesta correcta." },
  { id: "lumi-puertas-del-saber", file: "lumi-puertas-del-saber.html", name: "Lumi y las Puertas del Saber", emoji: "🚪", players: "1 jugador",
    pitch: "Plataformas: junta estrellas, salta enemigos y abre puertas respondiendo." },
  { id: "serpentina-sabia", file: "serpentina-sabia.html", name: "Serpentina Sabia", emoji: "🐍", players: "1 jugador",
    pitch: "Maneja una serpentina y cómete el globo con la respuesta correcta." },
  { id: "vuelo-sabio", file: "vuelo-sabio.html", name: "Vuelo Sabio", emoji: "🐦", players: "1 jugador",
    pitch: "Aletea con un toque y pasa por el hueco que tiene la respuesta correcta." },
  { id: "guardianes-del-arbol", file: "guardianes-del-arbol.html", name: "Guardianes del Árbol Sabio", emoji: "🌳", players: "1 jugador",
    pitch: "Responde para ganar chispas y construir torres que frenan a los Borrones." },
  { id: "cascada-del-saber", file: "cascada-del-saber.html", name: "Cascada del Saber", emoji: "💎", players: "1 jugador",
    pitch: "Une fichas de a tres: cuando se llena una barra, aparece una pregunta." },
  { id: "pique-sabio", file: "pique-sabio.html", name: "Pique Sabio", emoji: "🎣", players: "1 jugador",
    pitch: "Pesca en la laguna: cuando pica un pez, respóndele bien para sacarlo." },
  { id: "regata-del-saber", file: "regata-del-saber.html", name: "Regata del Saber", emoji: "⛵", players: "Por equipos",
    pitch: "Para jugar en clase: los equipos responden y sus barcos avanzan." },
];
