export type Availability = "disponivel" | "reservada" | "vendida";
export type Product = {
  id: string;
  name: string;
  category: string;
  size: string;
  description: string;
  condition: string;
  conditionDetails: string;
  priceCents: number;
  availability: Availability;
  published?: boolean;
  archived?: boolean;
  measurements: [string, string][];
  images: { src: string; alt: string; label: string }[];
  stock: 1;
  fictional: true;
};

const pictures = (slug: string, description: string) => [
  {
    src: `${import.meta.env.BASE_URL}/images/${slug}.svg`,
    alt: `Ilustração demonstrativa: ${description}.`,
    label: "Vista completa",
  },
  {
    src: `${import.meta.env.BASE_URL}/images/${slug}-detail.svg`,
    alt: `Detalhe da ilustração demonstrativa: ${description}.`,
    label: "Detalhe da ilustração",
  },
];

export const products: Product[] = [
  {
    id: "MOFO-001",
    name: "Vestido Jardim",
    category: "Vestidos",
    size: "M",
    priceCents: 4800,
    availability: "disponivel",
    condition: "Muito bom",
    description:
      "Flores delicadas, alças largas e uma saia soltinha. Um vestido midi para imaginar combinações leves.",
    conditionDetails:
      "Exemplo fictício: leve desgaste na costura interna, sem manchas ou rasgos.",
    measurements: [
      ["Busto", "92 cm"],
      ["Cintura", "76 cm"],
      ["Comprimento", "112 cm"],
    ],
    images: pictures(
      "vestido-jardim",
      "vestido midi rosado com pequenas flores",
    ),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-002",
    name: "Camisa Rosa Antigo",
    category: "Camisas",
    size: "G",
    priceCents: 3500,
    availability: "disponivel",
    condition: "Bom",
    description:
      "Camisa de manga longa com gola clássica e caimento amplo. O rosa suave acompanha jeans, saias e novas ideias.",
    conditionDetails:
      "Exemplo fictício: discreta marca de uso nos punhos; botões completos.",
    measurements: [
      ["Busto", "108 cm"],
      ["Ombros", "44 cm"],
      ["Comprimento", "68 cm"],
    ],
    images: pictures("camisa-rosa", "camisa rosa de manga longa e botões"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-003",
    name: "Jeans de Cintura Alta",
    category: "Calças",
    size: "M",
    priceCents: 6500,
    availability: "disponivel",
    condition: "Muito bom",
    description:
      "Jeans azul de corte reto e cintura alta. Uma base simples para deixar os detalhes da combinação aparecerem.",
    conditionDetails:
      "Exemplo fictício: desbotamento uniforme, sem rasgos e com fecho funcional.",
    measurements: [
      ["Cintura", "76 cm"],
      ["Quadril", "102 cm"],
      ["Comprimento", "102 cm"],
    ],
    images: pictures("jeans-azul", "calça jeans azul de corte reto"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-004",
    name: "Bolsa Caramelo",
    category: "Acessórios",
    size: "Único",
    priceCents: 4200,
    availability: "disponivel",
    condition: "Bom",
    description:
      "Bolsa pequena de alça longa e fecho frontal. Um toque caramelo para levar o essencial na composição.",
    conditionDetails:
      "Exemplo fictício: pequenas marcas na superfície e na ferragem. Material não especificado.",
    measurements: [
      ["Largura", "24 cm"],
      ["Altura", "18 cm"],
      ["Alça", "100 cm"],
    ],
    images: pictures(
      "bolsa-caramelo",
      "bolsa caramelo com alça e fecho bronze",
    ),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-005",
    name: "Cardigã Folhagem",
    category: "Blusas",
    size: "P",
    priceCents: 5800,
    availability: "reservada",
    condition: "Muito bom",
    description:
      "Cardigã verde com decote em V e botões claros. Uma camada leve para completar o garimpo.",
    conditionDetails:
      "Exemplo fictício: pequenas bolinhas na parte interna, sem pontos soltos.",
    measurements: [
      ["Busto", "88 cm"],
      ["Manga", "56 cm"],
      ["Comprimento", "57 cm"],
    ],
    images: pictures("cardiga-verde", "cardigã verde com decote em V"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-006",
    name: "Saia Quadriculada",
    category: "Saias",
    size: "M",
    priceCents: 3900,
    availability: "vendida",
    condition: "Bom",
    description:
      "Saia midi com quadriculado discreto e formato evasê. Um encontro entre linhas retas e movimento.",
    conditionDetails:
      "Exemplo fictício: bainha refeita e leve desgaste no cós.",
    measurements: [
      ["Cintura", "74 cm"],
      ["Quadril", "104 cm"],
      ["Comprimento", "72 cm"],
    ],
    images: pictures("saia-xadrez", "saia midi quadriculada em preto e branco"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-007",
    name: "Blusa Nuvem",
    category: "Blusas",
    size: "P",
    priceCents: 2800,
    availability: "disponivel",
    condition: "Muito bom",
    description:
      "Blusa clara de mangas curtas e gola redonda. Fácil de combinar e com espaço para os seus acessórios.",
    conditionDetails:
      "Exemplo fictício: leve sinal de uso na etiqueta; tecido sem manchas.",
    measurements: [
      ["Busto", "90 cm"],
      ["Ombros", "36 cm"],
      ["Comprimento", "55 cm"],
    ],
    images: pictures("blusa-nuvem", "blusa branca de mangas curtas"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-008",
    name: "Vestido Noite",
    category: "Vestidos",
    size: "G",
    priceCents: 5500,
    availability: "reservada",
    condition: "Bom",
    description:
      "Vestido escuro de alças largas e saia midi. Uma silhueta simples para brincar com cores nos detalhes.",
    conditionDetails:
      "Exemplo fictício: pequena marca na costura lateral, sem comprometer o caimento.",
    measurements: [
      ["Busto", "102 cm"],
      ["Cintura", "86 cm"],
      ["Comprimento", "115 cm"],
    ],
    images: pictures("vestido-noite", "vestido midi preto de alças largas"),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-009",
    name: "Lenço Pequeno Jardim",
    category: "Acessórios",
    size: "Único",
    priceCents: 2200,
    availability: "disponivel",
    condition: "Muito bom",
    description:
      "Lenço quadrado com motivos florais. No pescoço, na bolsa ou no cabelo: um detalhe para experimentar.",
    conditionDetails:
      "Exemplo fictício: bordas íntegras e leve vinco de armazenamento. Material não especificado.",
    measurements: [
      ["Largura", "65 cm"],
      ["Altura", "65 cm"],
    ],
    images: pictures(
      "lenco-floral",
      "lenço rosado com estampa floral e borda verde",
    ),
    stock: 1,
    fictional: true,
  },
  {
    id: "MOFO-010",
    name: "Jaqueta Azul de Todo Dia",
    category: "Camisas",
    size: "G",
    priceCents: 7800,
    availability: "vendida",
    condition: "Bom",
    description:
      "Jaqueta azul com bolsos frontais e botões. Uma peça de sobreposição para diferentes combinações.",
    conditionDetails:
      "Exemplo fictício: desgaste suave nos cotovelos e na gola, com todos os botões.",
    measurements: [
      ["Busto", "112 cm"],
      ["Ombros", "46 cm"],
      ["Comprimento", "62 cm"],
    ],
    images: pictures("jaqueta-azul", "jaqueta azul com gola e bolsos"),
    stock: 1,
    fictional: true,
  },
];

export const availabilityLabels: Record<Availability, string> = {
  disponivel: "Disponível",
  reservada: "Reservada",
  vendida: "Vendida",
};
export const categories = [...new Set(products.map((p) => p.category))];
export const sizes = ["P", "M", "G", "Único"];
export const formatPrice = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
