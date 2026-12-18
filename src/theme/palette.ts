export interface RoomPalette {
  background: {
    top: string;
    bottom: string;
  };
  structure: {
    baseSlab: string;
    floor: string;
    wall: string;
    trim: string;
    baseboard: string;
    floorHoney: string;
  };
  window: {
    frame: string;
    sill: string;
    glass: string;
    eveningGlass: string;
  };
  desk: {
    top: string;
    body: string;
    drawerFront: string;
    handle: string;
    mat: string;
  };
  shelf: {
    frame: string;
    board: string;
    bookAccent1: string;
    bookAccent2: string;
    bookAccent3: string;
    storageBox: string;
  };
  chair: {
    wood: string;
    cushion: string;
  };
  rug: {
    outer: string;
    inner: string;
  };
  lamp: {
    metal: string;
    bulbEmissive: string;
    shadeLight: string;
    brass: string;
  };
  laptop: {
    body: string;
    keyboard: string;
    screen: string;
    screenEmissive: string;
    bezel: string;
    keycap: string;
    keyboardWell: string;
    screenGlow: string;
  };
  officeChair: {
    frame: string;
    cushion: string;
    mesh: string;
    base: string;
    wheel: string;
    cylinder: string;
    armPad: string;
  };
  bookshelf: {
    walnut: string;
    walnutDark: string;
    books: string[];
    vase: string;
    frameWood: string;
    pictureMat: string;
    pictureArt: string;
    backPanel: string;
    globeOcean: string;
    globeLand: string;
    trophyGold: string;
    binders: [string, string, string];
    shelfLight: string;
    lightOak: string;
    lightOakTrim: string;
    warmBeigeBack: string;
    ledStrip: string;
  };
  cupboard: {
    body: string;
    drawerFront: string;
    gapShadow: string;
    handleSlot: string;
    toeKick: string;
    penCup: string;
    pen1: string;
    pen2: string;
    pen3: string;
  };
  monitor: {
    stand: string;
    bezel: string;
    screenGlow: string;
    backShell: string;
    ventDark: string;
    logoSilver: string;
  };
  deskLamp: {
    metal: string;
    accent: string;
    bulb: string;
    light: string;
  };
  cameraProp: {
    body: string;
    grip: string;
    lens: string;
    glass: string;
    dial: string;
  };
  mug: {
    ceramic: string;
    coffee: string;
  };
  figurine: {
    red: string;
    gold: string;
    coreBlue: string;
    base: string;
  };
  paintings: {
    blackFrame: string;
    woodFrame: string;
    matWhite: string;
    pictureLight: string;
    pictureGlow: string;
    whiteFrame: string;
  };
  openBook: {
    cover: string;
    pages: string;
  };
  helmet: {
    red: string;
    gold: string;
    groove: string;
    eyeGlow: string;
    stand: string;
  };
  speaker: {
    cabinet: string;
    cone: string;
    surround: string;
    led: string;
  };
  consoleProp: {
    white: string;
    black: string;
    padDark: string;
    btnA: string;
    btnB: string;
    btnX: string;
    btnY: string;
  };
  headphone: {
    standWood: string;
    standMetal: string;
    shell: string;
    cushion: string;
  };
  wallClock: {
    woodRim: string;
    faceCream: string;
    tick: string;
    handDark: string;
    secondRed: string;
  };
  evening: {
    bgTop: string;
    bgBottom: string;
    ambient: string;
    hemiSky: string;
    hemiGround: string;
    warmSky: string;
    warmGround: string;
    sunGolden: string;
    warm2700K: string;
  };
  hutch: {
    wood: string;
    door: string;
    handle: string;
    jar: string;
    storageBox: string;
    storageLid: string;
  };
  chairV2: {
    frameWhite: string;
    meshGrey: string;
    latticeGrey: string;
    chrome: string;
    mechDark: string;
    casterWheel: string;
  };
  helmetMarkV: {
    gold: string;
    red: string;
    groove: string;
    eyeGlow: string;
    earLed: string;
    baseBlack: string;
    remoteBody: string;
  };
  curtains: {
    fabric: string;
    rod: string;
    beigeMid: string;
    beigeHighlight: string;
    beigeShadow: string;
  };
  ledWarm: {
    strip: string;
  };
  ac: {
    body: string;
    vent: string;
    display: string;
    ledGreen: string;
    pipe: string;
  };
  ironMan: {
    gold: string;
    red: string;
    arcBlue: string;
    eyeWhite: string;
    base: string;
  };
  sideTable: {
    riser: string;
    canBody: string;
    canRim: string;
    concretePot: string;
    phoneBody: string;
    phoneScreen: string;
    earbudsCase: string;
    notebookCover: string;
    notebookPage: string;
    coaster: string;
    pedalBinBody: string;
    pedalBinLid: string;
    gameCase1: string;
    gameCase2: string;
    gameCase3: string;
    stickyNote: string;
  };
  couch: {
    slate: string;
    legs: string;
    pillowCream: string;
    throwTerracotta: string;
    offWhite: string;
    offWhiteSeam: string;
    pillowSage: string;
  };
  pool: {
    walnut: string;
    felt: string;
    pocketDark: string;
    pocketRim: string;
    diamond: string;
    cueWood: string;
    cueShaft: string;
    chalkBlue: string;
    feltBright: string;
    feltEmissive: string;
  };
  plant: {
    potTerracotta: string;
    potCream: string;
    soil: string;
    leafLight: string;
    leafMid: string;
    leafDark: string;
    potWhite: string;
    potWoven: string;
    potWovenRim: string;
    leafEdge: string;
    variegationCream: string;
    midribLight: string;
  };
  lights: {
    ambient: string;
    hemisphereSky: string;
    hemisphereGround: string;
    sun: string;
    pendant: string;
    warmFillSky: string;
    warmFillGround: string;
  };
  interactive: {
    hoverEmissive: string;
  };
}

export const lightPalette: RoomPalette = {
  background: {
    top: '#FAF8F5',
    bottom: '#E4E6E9',
  },
  structure: {
    baseSlab: '#C49A6C',
    floor: '#E9D6B9',
    wall: '#F6F3EC',
    trim: '#C99F72',
    baseboard: '#E5DDD0',
    floorHoney: '#D5AE7A',
  },
  window: {
    frame: '#B5885D',
    sill: '#D6B189',
    glass: '#D7EEFA',
    eveningGlass: '#8A96A8',
  },
  desk: {
    top: '#DFBE99',
    body: '#EFEBE2',
    drawerFront: '#E4DDD1',
    handle: '#4C4A46',
    mat: '#9BA9A1',
  },
  shelf: {
    frame: '#C69B6F',
    board: '#DFBE99',
    bookAccent1: '#D57C63',
    bookAccent2: '#86A88D',
    bookAccent3: '#7CA1B8',
    storageBox: '#EAE1D2',
  },
  chair: {
    wood: '#B98A5D',
    cushion: '#DDD5C7',
  },
  rug: {
    outer: '#C8C7C3',
    inner: '#E3E2DE',
  },
  lamp: {
    metal: '#262729',
    bulbEmissive: '#FFF1C9',
    shadeLight: '#F4EDE0',
    brass: '#C9A15F',
  },
  laptop: {
    body: '#CFD4DA',
    keyboard: '#3B3F46',
    screen: '#99C4E2',
    screenEmissive: '#B6DAF2',
    bezel: '#1D1F23',
    keycap: '#2E3238',
    keyboardWell: '#23262B',
    screenGlow: '#8BC6F2',
  },
  officeChair: {
    frame: '#E3E0D8',
    cushion: '#D5D0C5',
    mesh: '#B8B4AA',
    base: '#D7D4CC',
    wheel: '#3A3B3E',
    cylinder: '#5D5F64',
    armPad: '#C9C4B8',
  },
  bookshelf: {
    walnut: '#5B3F2C',
    walnutDark: '#473020',
    books: ['#8B6B5C', '#6A8273', '#677B8D', '#A48964', '#8E7981', '#77756E'],
    vase: '#DCD3C5',
    frameWood: '#6E4F38',
    pictureMat: '#F4F0E8',
    pictureArt: '#8BA297',
    backPanel: '#AD865F',
    globeOcean: '#6F98B0',
    globeLand: '#8BA887',
    trophyGold: '#D8B158',
    binders: ['#677B8D', '#B66F5D', '#758E7A'],
    shelfLight: '#FFE6C4',
    lightOak: '#D7B992',
    lightOakTrim: '#C4A278',
    warmBeigeBack: '#DDD6C7',
    ledStrip: '#FFD9A0',
  },
  cupboard: {
    body: '#F3EFE6',
    drawerFront: '#EAE4D8',
    gapShadow: '#373531',
    handleSlot: '#3C3A36',
    toeKick: '#D6CFC2',
    penCup: '#6E867C',
    pen1: '#C97B5D',
    pen2: '#677B8D',
    pen3: '#D4B064',
  },
  monitor: {
    stand: '#C9CED4',
    bezel: '#22252A',
    screenGlow: '#82C0F0',
    backShell: '#D9DDE2',
    ventDark: '#4B4F56',
    logoSilver: '#9DA3AB',
  },
  deskLamp: {
    metal: '#32353B',
    accent: '#C9A26B',
    bulb: '#FFF0C2',
    light: '#FFE2B5',
  },
  cameraProp: {
    body: '#2C2F35',
    grip: '#1E2024',
    lens: '#3B3F47',
    glass: '#4B7898',
    dial: '#C8CCD2',
  },
  mug: {
    ceramic: '#EFEAE0',
    coffee: '#4E3524',
  },
  figurine: {
    red: '#B8332E',
    gold: '#D8AC52',
    coreBlue: '#76E4FF',
    base: '#202226',
  },
  paintings: {
    blackFrame: '#25272B',
    woodFrame: '#B88D63',
    matWhite: '#F7F4ED',
    pictureLight: '#C5A267',
    pictureGlow: '#FFE7C2',
    whiteFrame: '#F2EFE8',
  },
  openBook: {
    cover: '#5E6B75',
    pages: '#F3EFE5',
  },
  helmet: {
    red: '#A62220',
    gold: '#DFB14B',
    groove: '#4B1413',
    eyeGlow: '#D8FAFF',
    stand: '#1D1F24',
  },
  speaker: {
    cabinet: '#45484F',
    cone: '#25272B',
    surround: '#646872',
    led: '#7CE8A8',
  },
  consoleProp: {
    white: '#F4F2EC',
    black: '#23262C',
    padDark: '#363A42',
    btnA: '#64C47D',
    btnB: '#E06C6C',
    btnX: '#6CA9E0',
    btnY: '#E4C35C',
  },
  headphone: {
    standWood: '#C9A276',
    standMetal: '#757A82',
    shell: '#35383F',
    cushion: '#24262A',
  },
  wallClock: {
    woodRim: '#B98C60',
    faceCream: '#F7F3EA',
    tick: '#4B4843',
    handDark: '#2A2B2E',
    secondRed: '#C85545',
  },
  evening: {
    bgTop: '#2B2724',
    bgBottom: '#4A443F',
    ambient: '#FFE8D2',
    hemiSky: '#FFDAB5',
    hemiGround: '#4A4038',
    warmSky: '#FFD4A8',
    warmGround: '#3E362F',
    sunGolden: '#FFB36B',
    warm2700K: '#FFC88A',
  },
  hutch: {
    wood: '#CCA77C',
    door: '#DEC29D',
    handle: '#43403C',
    jar: '#EAE3D5',
    storageBox: '#3B3D42',
    storageLid: '#2B2D31',
  },
  chairV2: {
    frameWhite: '#EDEAE2',
    meshGrey: '#92959B',
    latticeGrey: '#D8D4CA',
    chrome: '#D4D8DF',
    mechDark: '#35373C',
    casterWheel: '#2C2E33',
  },
  helmetMarkV: {
    gold: '#D9A520',
    red: '#A3141C',
    groove: '#320B0E',
    eyeGlow: '#7FD0FF',
    earLed: '#70C8FF',
    baseBlack: '#1C1D20',
    remoteBody: '#24262B',
  },
  curtains: {
    fabric: '#3B3836',
    rod: '#272625',
    beigeMid: '#C2AB88',
    beigeHighlight: '#D8C4A3',
    beigeShadow: '#A28B6A',
  },
  ledWarm: {
    strip: '#FFB86B',
  },
  ac: {
    body: '#F2F0EC',
    vent: '#4B4D52',
    display: '#22262D',
    ledGreen: '#5EE088',
    pipe: '#E6E3DC',
  },
  ironMan: {
    gold: '#C9A24A',
    red: '#A31621',
    arcBlue: '#BCEEFF',
    eyeWhite: '#F4FAFF',
    base: '#1B1D21',
  },
  sideTable: {
    riser: '#C5A276',
    canBody: '#355A7A',
    canRim: '#CFD4DA',
    concretePot: '#A9ABA8',
    phoneBody: '#25282E',
    phoneScreen: '#4C78A8',
    earbudsCase: '#F4F1EA',
    notebookCover: '#4E6359',
    notebookPage: '#F4EFE4',
    coaster: '#B98D62',
    pedalBinBody: '#AEB3BA',
    pedalBinLid: '#2F3238',
    gameCase1: '#3C5B82',
    gameCase2: '#2C2E34',
    gameCase3: '#8B423D',
    stickyNote: '#F2DE88',
  },
  couch: {
    slate: '#3D4552',
    legs: '#4A3324',
    pillowCream: '#EFE9DD',
    throwTerracotta: '#C76D52',
    offWhite: '#ECE7DC',
    offWhiteSeam: '#D5CEC0',
    pillowSage: '#8A9A7B',
  },
  pool: {
    walnut: '#4E3422',
    felt: '#1F6B45',
    pocketDark: '#121315',
    pocketRim: '#222428',
    diamond: '#F2EEE4',
    cueWood: '#5F3B24',
    cueShaft: '#E3CFAF',
    chalkBlue: '#3A74A8',
    feltBright: '#2F8F5A',
    feltEmissive: '#0D3B22',
  },
  plant: {
    potTerracotta: '#C97B5D',
    potCream: '#ECE6DC',
    soil: '#5C4938',
    leafLight: '#7BAE7F',
    leafMid: '#5F9367',
    leafDark: '#477751',
    potWhite: '#F4F1EA',
    potWoven: '#C79F70',
    potWovenRim: '#B08758',
    leafEdge: '#97C48B',
    variegationCream: '#E5E7A8',
    midribLight: '#A8CF98',
  },
  lights: {
    ambient: '#FFFDF9',
    hemisphereSky: '#FFFBF2',
    hemisphereGround: '#D9CFC0',
    sun: '#FFE8C2',
    pendant: '#FFE0B2',
    warmFillSky: '#FFEED6',
    warmFillGround: '#E2D6C3',
  },
  interactive: {
    hoverEmissive: '#FFE09E',
  },
};

export const palette: RoomPalette = lightPalette;
