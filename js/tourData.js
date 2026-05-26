// Datos del recorrido virtual 360 - IES CINOC
// Orden inverso de fotos (de 030 a 003) para navegación de arriba a abajo
// Sistema de hotspots multi-direccionales: cada escena puede tener N botones posicionados libremente

const tourData = [
  {
    id: 0,
    title: "Estación 1",
    image: "assets/images/360/IMG_20260515_152602_00_030.jpg",
    particles: "leaves",
    paintings: [
      { 
        src: "#img-cuadro1", 
        position: "-3.5 1.5 -3.5", 
        width: 2.8, 
        height: 2.1,
        description: "La IES CINOC, fundada a partir de las raíces del Colegio Nacional de Oriente en 1948 por líderes cívicos y el hermano Martín Ochoa Jaramillo, se ha consolidado como referente de educación técnica en Pensilvania, Caldas. En 1978, mediante el Decreto 1342, impulsó la formación postsecundaria con clases nocturnas, marcando el nacimiento de la educación superior en la región. Esta obra simboliza la reconstrucción de la memoria histórica y la verdad sobre el conflicto armado en el Oriente de Caldas, donde la IES CINOC asume un rol protagónico en la no repetición de la violencia."
      }
    ],
    hotspots: [
      { targetId: 1, position: "0 0.8 -4", label: "→ Estación 2", rotation: 0 }
    ]
  },
  {
    id: 1,
    title: "Estación 2",
    image: "assets/images/360/IMG_20260515_152529_00_029.jpg",
    particles: "none",
    hotspots: [
      { targetId: 0, position: "0 0.8 4", label: "← Estación 1", rotation: 180 },
      { targetId: 2, position: "0 0.8 -4", label: "→ Estación 3", rotation: 0 }
    ]
  },
  {
    id: 2,
    title: "Estación 3",
    image: "assets/images/360/IMG_20260515_152415_00_028.jpg",
    particles: "none",
    hotspots: [
      { targetId: 1, position: "0 0.8 4", label: "← Estación 2", rotation: 180 },
      { targetId: 3, position: "0 0.8 -4", label: "→ Estación 4", rotation: 0 }
    ]
  },
  {
    id: 3,
    title: "Estación 4",
    image: "assets/images/360/IMG_20260515_152328_00_027.jpg",
    particles: "none",
    hotspots: [
      { targetId: 2, position: "0 0.8 4", label: "← Estación 3", rotation: 180 },
      { targetId: 4, position: "0 0.8 -4", label: "→ Estación 5", rotation: 0 }
    ]
  },
  {
    id: 4,
    title: "Estación 5",
    image: "assets/images/360/IMG_20260515_152223_00_026.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 3, position: "0 0.8 4", label: "← Estación 4", rotation: 180 },
      { targetId: 5, position: "0 0.8 -4", label: "→ Estación 6", rotation: 0 }
    ]
  },
  {
    id: 5,
    title: "Estación 6",
    image: "assets/images/360/IMG_20260515_152141_00_025.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 4, position: "0 0.8 4", label: "← Estación 5", rotation: 180 },
      { targetId: 6, position: "0 0.8 -4", label: "→ Estación 7", rotation: 0 }
    ]
  },
  {
    id: 6,
    title: "Estación 7",
    image: "assets/images/360/IMG_20260515_152047_00_024.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 5, position: "0 0.8 4", label: "← Estación 6", rotation: 180 },
      { targetId: 7, position: "0 0.8 -4", label: "→ Estación 8", rotation: 0 }
    ]
  },
  {
    id: 7,
    title: "Estación 8",
    image: "assets/images/360/IMG_20260515_151825_00_023.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 6, position: "0 0.8 4", label: "← Estación 7", rotation: 180 },
      { targetId: 8, position: "0 0.8 -4", label: "→ Estación 9", rotation: 0 }
    ]
  },
  {
    id: 8,
    title: "Estación 9",
    image: "assets/images/360/IMG_20260515_151728_00_022.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 7, position: "0 0.8 4", label: "← Estación 8", rotation: 180 },
      { targetId: 9, position: "0 0.8 -4", label: "→ Estación 10", rotation: 0 }
    ]
  },
  {
    id: 9,
    title: "Estación 10",
    image: "assets/images/360/IMG_20260515_151651_00_021.jpg",
    particles: "leaves",
    paintings: [
      { 
        src: "#img-cuadro2", 
        position: "0 1.5 -4.5", 
        width: 2.8, 
        height: 2.1,
        description: "La institución se transformó formalmente en IES CINOC el 16 de enero de 1996, consolidando programas técnicos profesionales y tecnológicos en áreas como Informática, Gestión Ambiental y Producción Agropecuaria. Con más de cuatro décadas de servicio, ha formado a miles de jóvenes rurales del Oriente de Caldas, convirtiéndose en motor de desarrollo socioeconómico. Esta obra representa la resiliencia y el arraigo de las familias campesinas frente a los embates de la violencia, donde los programas técnicos e industriales actúan como puentes de transformación."
      }
    ],
    hotspots: [
      { targetId: 8, position: "0 0.8 4", label: "← Estación 9", rotation: 180 },
      { targetId: 10, position: "0 0.8 -4", label: "→ Estación 11", rotation: 0 }
    ]
  },
  {
    id: 10,
    title: "Estación 11",
    image: "assets/images/360/IMG_20260515_151448_00_020.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 9, position: "0 0.8 4", label: "← Estación 10", rotation: 180 },
      { targetId: 11, position: "0 0.8 -4", label: "→ Estación 12", rotation: 0 }
    ]
  },
  {
    id: 11,
    title: "Estación 12",
    image: "assets/images/360/IMG_20260515_151345_00_019.jpg",
    particles: "none",
    hotspots: [
      { targetId: 10, position: "0 0.8 4", label: "← Estación 11", rotation: 180 },
      { targetId: 12, position: "0 0.8 -4", label: "→ Estación 13", rotation: 0 }
    ]
  },
  {
    id: 12,
    title: "Estación 13",
    image: "assets/images/360/IMG_20260515_151213_00_018.jpg",
    particles: "sparkles",
    hotspots: [
      { targetId: 11, position: "0 0.8 4", label: "← Estación 12", rotation: 180 },
      { targetId: 13, position: "0 0.8 -4", label: "→ Estación 14", rotation: 0 }
    ]
  },
  {
    id: 13,
    title: "Estación 14",
    image: "assets/images/360/IMG_20260515_151107_00_017.jpg",
    particles: "sparkles",
    hotspots: [
      { targetId: 12, position: "0 0.8 4", label: "← Estación 13", rotation: 180 },
      { targetId: 14, position: "0 0.8 -4", label: "→ Estación 15", rotation: 0 }
    ]
  },
  {
    id: 14,
    title: "Estación 15",
    image: "assets/images/360/IMG_20260515_151031_00_016.jpg",
    particles: "none",
    hotspots: [
      { targetId: 13, position: "0 0.8 4", label: "← Estación 14", rotation: 180 },
      { targetId: 15, position: "0 0.8 -4", label: "→ Estación 16", rotation: 0 }
    ]
  },
  {
    id: 15,
    title: "Estación 16",
    image: "assets/images/360/IMG_20260515_150917_00_015.jpg",
    particles: "none",
    hotspots: [
      { targetId: 14, position: "0 0.8 4", label: "← Estación 15", rotation: 180 },
      { targetId: 16, position: "0 0.8 -4", label: "→ Estación 17", rotation: 0 }
    ]
  },
  {
    id: 16,
    title: "Estación 17",
    image: "assets/images/360/IMG_20260515_150756_00_014.jpg",
    particles: "none",
    hotspots: [
      { targetId: 15, position: "0 0.8 4", label: "← Estación 16", rotation: 180 },
      { targetId: 17, position: "0 0.8 -4", label: "→ Estación 18", rotation: 0 }
    ]
  },
  {
    id: 17,
    title: "Estación 18",
    image: "assets/images/360/IMG_20260515_150617_00_013.jpg",
    particles: "tech",
    hotspots: [
      { targetId: 16, position: "0 0.8 4", label: "← Estación 17", rotation: 180 },
      { targetId: 18, position: "0 0.8 -4", label: "→ Estación 19", rotation: 0 }
    ]
  },
  {
    id: 18,
    title: "Estación 19",
    image: "assets/images/360/IMG_20260515_150436_00_012.jpg",
    particles: "tech",
    hotspots: [
      { targetId: 17, position: "0 0.8 4", label: "← Estación 18", rotation: 180 },
      { targetId: 19, position: "0 0.8 -4", label: "→ Estación 20", rotation: 0 }
    ]
  },
  {
    id: 19,
    title: "Estación 20",
    image: "assets/images/360/IMG_20260515_150348_00_011.jpg",
    particles: "none",
    paintings: [
      { 
        src: "#img-cuadro3", 
        position: "3.5 1.5 -3.5", 
        width: 2.8, 
        height: 2.1,
        description: "La IES CINOC destaca hoy por su Museo de la Conflictividad, un espacio pedagógico que preserva la memoria del conflicto armado y promueve la cultura de paz en la región. A través de la investigación, la extensión comunitaria y programas como Gestión Ambiental y Desarrollo Agroforestal, la institución siembra conocimientos para la convivencia pacífica con la naturaleza y el progreso integral de Pensilvania y el Oriente de Caldas, proyectando un futuro sustentado en la equidad social y la paz ecológica."
      }
    ],
    hotspots: [
      { targetId: 18, position: "0 0.8 4", label: "← Estación 19", rotation: 180 },
      { targetId: 20, position: "0 0.8 -4", label: "→ Estación 21", rotation: 0 }
    ]
  },
  {
    id: 20,
    title: "Estación 21",
    image: "assets/images/360/IMG_20260515_150238_00_010(1).jpg",
    particles: "none",
    hotspots: [
      { targetId: 19, position: "0 0.8 4", label: "← Estación 20", rotation: 180 },
      { targetId: 21, position: "0 0.8 -4", label: "→ Estación 22", rotation: 0 }
    ]
  },
  {
    id: 21,
    title: "Estación 22",
    image: "assets/images/360/IMG_20260515_150104_00_009.jpg",
    particles: "none",
    hotspots: [
      { targetId: 20, position: "0 0.8 4", label: "← Estación 21", rotation: 180 },
      { targetId: 22, position: "0 0.8 -4", label: "→ Estación 23", rotation: 0 }
    ]
  },
  {
    id: 22,
    title: "Estación 23",
    image: "assets/images/360/IMG_20260515_150043_00_008.jpg",
    particles: "none",
    hotspots: [
      { targetId: 21, position: "0 0.8 4", label: "← Estación 22", rotation: 180 },
      { targetId: 23, position: "0 0.8 -4", label: "→ Estación 24", rotation: 0 }
    ]
  },
  {
    id: 23,
    title: "Estación 24",
    image: "assets/images/360/IMG_20260515_145916_00_007.jpg",
    particles: "none",
    hotspots: [
      { targetId: 22, position: "0 0.8 4", label: "← Estación 23", rotation: 180 },
      { targetId: 24, position: "0 0.8 -4", label: "→ Estación 25", rotation: 0 }
    ]
  },
  {
    id: 24,
    title: "Estación 25",
    image: "assets/images/360/IMG_20260515_145813_00_006.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 23, position: "0 0.8 4", label: "← Estación 24", rotation: 180 },
      { targetId: 25, position: "0 0.8 -4", label: "→ Estación 26", rotation: 0 }
    ]
  },
  {
    id: 25,
    title: "Estación 26",
    image: "assets/images/360/IMG_20260515_145703_00_005.jpg",
    particles: "none",
    hotspots: [
      { targetId: 24, position: "0 0.8 4", label: "← Estación 25", rotation: 180 },
      { targetId: 26, position: "0 0.8 -4", label: "→ Estación 27", rotation: 0 }
    ]
  },
  {
    id: 26,
    title: "Estación 27",
    image: "assets/images/360/IMG_20260515_145553_00_004.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 25, position: "0 0.8 4", label: "← Estación 26", rotation: 180 },
      { targetId: 27, position: "0 0.8 -4", label: "→ Estación 28", rotation: 0 }
    ]
  },
  {
    id: 27,
    title: "Estación 28",
    image: "assets/images/360/IMG_20260515_145340_00_003.jpg",
    particles: "leaves",
    hotspots: [
      { targetId: 26, position: "0 0.8 4", label: "← Estación 27", rotation: 180 },
      { targetId: 0, position: "0 0.8 -4", label: "⟲ Volver a Estación 1", rotation: 0 }
    ]
  }
];

// Hacer disponible globalmente
window.tourData = tourData;
console.log("tourData cargado: " + tourData.length + " escenas con info institucional IES CINOC.");
