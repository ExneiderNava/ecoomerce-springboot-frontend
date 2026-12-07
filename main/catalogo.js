const products = [
  {
    "id": "cepillo-de-dientes",
    "image": "cepillo de dientes.jpeg",
    "name": "Cepillo de dientes de bambú",
    "description": "Un cepillo de dientes con mango de bambú sostenible y cerdas naturales.",
    "price": 4000,
    "categories": [
      "hogar",
      "cuidado"
    ]
  },
  {
    "id": "contenedor",
    "image": "contenedor.jpeg",
    "name": "Contenedores de Acero Inoxidable con Tapa de Corcho",
    "description": "Un juego de dos contenedores de acero inoxidable con tapas de corcho natural",
    "price": 30000,
    "categories": [
      "hogar",
      "alimentos"
    ]
  },
  {
    "id": "cubiertos",
    "image": "cubiertos.jpeg",
    "name": "Cubiertos de Madera de Viaje",
    "description": "Un juego de cubiertos de viaje ligero y reutilizable hecho de madera de abedul pulida.",
    "price": 10000,
    "categories": [
      "hogar",
      "alimentos"
    ]
  },
  {
    "id": "Envoltorios",
    "image": "Envoltorios.jpeg",
    "name": "Envoltorios de cera de abeja",
    "description": "Telas de algodón orgánico impregnadas con cera, resina y aceite.",
    "price": 20000,
    "categories": [
      "alimentos"
    ]
  },
  {
    "id": "jabon",
    "image": "jabon.jpeg",
    "name": "Champú Sólido y Jabón en Caja",
    "description": "Una barra de champú sólido para cabello natural y un jabón artesanal.",
    "price": 10000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "libreta",
    "image": "libreta.jpeg",
    "name": "Libreta de Papel Reciclado y Bolígrafo de Bambú",
    "description": "Una libreta A5 con cubiertas de cartón reciclado y páginas de papel kraft marrón, Se acompaña de un bolígrafo con cuerpo de bambú.",
    "price": 10000,
    "categories": [
      "hogar"
    ]
  },
  {
    "id": "pagitas",
    "image": "pagitas.png",
    "name": "Juego de Pajitas Reutilizables de Acero Inoxidable",
    "description": "Un juego de pajitas reutilizables de acero inoxidable con cepillo de limpieza.",
    "price": 10000,
    "categories": [
      "alimentos"
    ]
  },
  {
    "id": "toallitas",
    "image": "toallitas.png",
    "name": "Juego de Almohadillas de Algodón Reutilizables y Accesorios",
    "description": "Un juego de toallitas faciales reutilizables hechas de algodón orgánico suave, ideales para la limpieza diaria y el cuidado de la piel.",
    "price": 8000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "jabones-combo",
    "image": "jabones-combo.png",
    "name": "Trío de Jabones Botánicos y Jabonera de Madera",
    "description": "Un trío de jabones artesanales con ingredientes botánicos naturales, acompañados de una jabonera de madera sostenible.",
    "price": 25000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "vela",
    "image": "vela.png",
    "name": "Vela Aromática de Cera de Soja en Frasco de Vidrio Ámbar",
    "description": "Una vela aromática hecha de cera de soja natural, con fragancia de lavanda y eucalipto, presentada en un frasco de vidrio ámbar reciclable.",
    "price": 8000,
    "categories": [
      "hogar"
    ]
  },
  {
    "id": "desodorante",
    "image": "desodorante.png",
    "name": "Barra de Acondicionador Sólido Artesanal",
    "description": "Una barra de acondicionador sólido hecha a mano con ingredientes naturales como manteca de karité y aceite de coco, ideal para hidratar y suavizar el cabello sin plástico.",
    "price": 10000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "vaso",
    "image": "vaso.png",
    "name": "Vaso de Viaje Reutilizable",
    "description": "Un vaso de viaje reutilizable hecho de materiales sostenibles, perfecto para reducir el uso de plásticos con posavasos de corchete.",
    "price": 10000,
    "categories": [
      "hogar",
      "alimentos"
    ]
  },
  {
    "id": "kit-cocina",
    "image": "kit-cocina.png",
    "name": "Kit Eco-Amigable para Cocina y Cuidado Personal",
    "description": "Conjunto sostenible y elegante diseñado para reducir el desperdicio en el hogar.",
    "price": 10000,
    "categories": [
      "hogar"
    ]
  },
  {
    "id": "shampoo",
    "image": "shampoo.jpeg",
    "name": "Champú Sólido de Avena y Carbón Activo",
    "description": "barra de champú sólida artesanal y vegana, formulada con copos de avena naturales y carbón activo.",
    "price": 6000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "polvo-dental",
    "image": "polvo-dental.png",
    "name": "Polvo Dental Natural de Menta y Carbón Activo",
    "description": "polvo dental natural está formulado con ingredientes botánicos, menta refrescante y un toque de carbón activo",
    "price": 10000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "pastillas",
    "image": "pastillas.png",
    "name": "Barras de Bálsamo Sólido Caffè Latte",
    "description": "Barras de bálsamo sólido están formuladas con manteca de cacao pura y extracto de café",
    "price": 12000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "bolsas",
    "image": "bolsas.png",
    "name": "Juego de Bolsas de Silicona Reutilizables",
    "description": "Juego de bolsas de silicona reutilizables para almacenar alimentos y reducir el uso de plásticos.",
    "price": 8000,
    "categories": [
      "hogar",
      "alimentos"
    ]
  },
  {
    "id": "manteca",
    "image": "manteca.png",
    "name": "Manteca Corporal de Cacao y Shea",
    "description": "Manteca corporal elaborada con ingredientes naturales, ideal para hidratar y nutrir la piel.",
    "price": 12000,
    "categories": [
      "cuidado"
    ]
  },
  {
    "id": "especias",
    "image": "especias.png",
    "name": "Kit de Especias Orgánicas en Frascos de Vidrio",
    "description": "Kit de especias orgánicas en frascos de vidrio, perfecto para cocinar con ingredientes naturales.",
    "price": 18000,
    "categories": [
      "alimentos"
    ]
  },
  {
    "id": "limpiador",
    "image": "limpiador.png",
    "name": "Set de Limpiadores Concentrados Ecológicos",
    "description": "Set de limpiadores concentrados ecológicos, ideales para limpiar y desinfectar superficies.",
    "price": 20000,
    "categories": [
      "hogar"
    ]
  }
];
