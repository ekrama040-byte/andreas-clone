export type PlayCategory = "Animations" | "Interface" | "Experiments";

export interface PlayItem {
  id: string;
  title: string;
  category: PlayCategory;
  type: "image" | "video";
  src: string;
}

export const PLAY_ITEMS: PlayItem[] = [
  // Videos (Animations) — update filenames if your /public videos use different names
  {
    id: "vid-1",
    title: "Motion study 01",
    category: "Animations",
    type: "video",
    src: "/video_1.mp4",
  },
  {
    id: "vid-2",
    title: "Motion study 02",
    category: "Animations",
    type: "video",
    src: "/video_2.mp4",
  },
  {
    id: "vid-3",
    title: "Interaction loop 03",
    category: "Animations",
    type: "video",
    src: "/video_3.mp4",
  },
  {
    id: "vid-4",
    title: "Micro-interaction 04",
    category: "Animations",
    type: "video",
    src: "/video_4.mp4",
  },

  // Designs (Interface): design_1.png -> design_6.png
  {
    id: "design-1",
    title: "Interface exploration 01",
    category: "Interface",
    type: "image",
    src: "/design_1.png",
  },
  {
    id: "design-2",
    title: "Interface exploration 02",
    category: "Interface",
    type: "image",
    src: "/design_2.png",
  },
  {
    id: "design-3",
    title: "Interface exploration 03",
    category: "Interface",
    type: "image",
    src: "/design_3.png",
  },
  {
    id: "design-4",
    title: "Interface exploration 04",
    category: "Interface",
    type: "image",
    src: "/design_4.png",
  },
  {
    id: "design-5",
    title: "Interface exploration 05",
    category: "Interface",
    type: "image",
    src: "/design_5.png",
  },
  {
    id: "design-6",
    title: "Interface exploration 06",
    category: "Interface",
    type: "image",
    src: "/design_6.png",
  },

  // Images (Experiments & Moments): image_1.png -> image_12.png
  {
    id: "img-1",
    title: "Visual study 01",
    category: "Experiments",
    type: "image",
    src: "/image_1.png",
  },
  {
    id: "img-2",
    title: "Visual study 02",
    category: "Experiments",
    type: "image",
    src: "/image_2.png",
  },
  {
    id: "img-3",
    title: "Visual study 03",
    category: "Experiments",
    type: "image",
    src: "/image_3.png",
  },
  {
    id: "img-4",
    title: "Visual study 04",
    category: "Experiments",
    type: "image",
    src: "/image_4.png",
  },
  {
    id: "img-5",
    title: "Visual study 05",
    category: "Experiments",
    type: "image",
    src: "/image_5.png",
  },
  {
    id: "img-6",
    title: "Visual study 06",
    category: "Experiments",
    type: "image",
    src: "/image_6.png",
  },
  {
    id: "img-7",
    title: "Visual study 07",
    category: "Animations",
    type: "image",
    src: "/image_7.png",
  },
  {
    id: "img-8",
    title: "Visual study 08",
    category: "Animations",
    type: "image",
    src: "/image_8.png",
  },
  {
    id: "img-9",
    title: "Visual study 09",
    category: "Interface",
    type: "image",
    src: "/image_9.png",
  },
  {
    id: "img-10",
    title: "Visual study 10",
    category: "Interface",
    type: "image",
    src: "/image_10.png",
  },
  {
    id: "img-11",
    title: "Visual study 11",
    category: "Experiments",
    type: "image",
    src: "/image_11.png",
  },
  {
    id: "img-12",
    title: "Visual study 12",
    category: "Experiments",
    type: "image",
    src: "/image_12.png",
  },
];

export const PLAY_CATEGORIES: PlayCategory[] = [
  "Animations",
  "Interface",
  "Experiments",
];