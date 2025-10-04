export const ROOM_TEMPLATES = {
  livingRoom: {
    name: 'Living Room',
    dimensions: { width: 5, length: 4, height: 2.5 },
    windows: 2,
    doors: 1,
    type: 'livingRoom'
  },
  bedroom: {
    name: 'Bedroom', 
    dimensions: { width: 4, length: 3, height: 2.5 },
    windows: 1,
    doors: 1,
    type: 'bedroom'
  },
  study: {
    name: 'Study Room',
    dimensions: { width: 3, length: 3, height: 2.5 },
    windows: 1, 
    doors: 1,
    type: 'study'
  },
};

export const FURNITURE_ITEMS = {
  sofa: { width: 2, depth: 1, height: 0.8 },
  table: { width: 1.5, depth: 0.8, height: 0.4 },
  chair: { width: 0.5, depth: 0.5, height: 0.9 },
  bed: { width: 2, depth: 1.8, height: 0.5 },
  desk: { width: 1.2, depth: 0.6, height: 0.75 },
  bookshelf: { width: 1, depth: 0.3, height: 1.8 },
};

export const AI_BACKEND_URL = 'http://localhost:11434';