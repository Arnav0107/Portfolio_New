import * as THREE from 'three';
import { palette } from '../theme/palette';

function standardMat(
  color: string,
  roughness = 0.85,
  metalness = 0.04
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

export const materials = {
  // Structure
  baseSlab: standardMat(palette.structure.baseSlab, 0.82, 0.02),
  floor: standardMat(palette.structure.floor, 0.78, 0.02),
  floorHoney: standardMat(palette.structure.floorHoney, 0.44, 0.06),
  wall: standardMat(palette.structure.wall, 0.92, 0.0),
  trim: standardMat(palette.structure.trim, 0.8, 0.02),
  baseboard: standardMat(palette.structure.baseboard, 0.88, 0.0),

  // Window
  windowFrame: standardMat(palette.window.frame, 0.78, 0.03),
  windowSill: standardMat(palette.window.sill, 0.75, 0.02),
  windowGlass: new THREE.MeshStandardMaterial({
    color: palette.window.glass,
    transparent: true,
    opacity: 0.24,
    roughness: 0.12,
    metalness: 0.08,
    depthWrite: false,
  }),
  windowGlassEvening: new THREE.MeshStandardMaterial({
    color: palette.window.eveningGlass,
    emissive: palette.window.eveningGlass,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.34,
    roughness: 0.18,
    metalness: 0.05,
    depthWrite: false,
  }),

  // Desk
  deskTop: standardMat(palette.desk.top, 0.75, 0.02),
  deskBody: standardMat(palette.desk.body, 0.88, 0.01),
  deskDrawer: standardMat(palette.desk.drawerFront, 0.85, 0.01),
  deskHandle: standardMat(palette.desk.handle, 0.4, 0.6),
  deskMat: standardMat(palette.desk.mat, 0.92, 0.0),

  // Shelf
  shelfFrame: standardMat(palette.shelf.frame, 0.8, 0.02),
  shelfBoard: standardMat(palette.shelf.board, 0.76, 0.02),
  bookAccent1: standardMat(palette.shelf.bookAccent1, 0.85, 0.02),
  bookAccent2: standardMat(palette.shelf.bookAccent2, 0.85, 0.02),
  bookAccent3: standardMat(palette.shelf.bookAccent3, 0.85, 0.02),
  storageBox: standardMat(palette.shelf.storageBox, 0.9, 0.0),

  // Chair
  chairWood: standardMat(palette.chair.wood, 0.78, 0.02),
  chairCushion: standardMat(palette.chair.cushion, 0.94, 0.0),

  // Rug
  rugOuter: standardMat(palette.rug.outer, 0.96, 0.0),
  rugInner: standardMat(palette.rug.inner, 0.96, 0.0),

  // Lamp
  lampMetal: standardMat(palette.lamp.metal, 0.45, 0.45),
  lampShadeLight: standardMat(palette.lamp.shadeLight, 0.72, 0.04),
  lampBrass: standardMat(palette.lamp.brass, 0.3, 0.78),
  lampBulb: new THREE.MeshStandardMaterial({
    color: palette.lamp.bulbEmissive,
    emissive: palette.lamp.bulbEmissive,
    emissiveIntensity: 1.25,
    roughness: 0.3,
  }),

  // Laptop
  laptopBody: standardMat(palette.laptop.body, 0.38, 0.55),
  laptopKeyboard: standardMat(palette.laptop.keyboard, 0.65, 0.2),
  laptopScreen: new THREE.MeshStandardMaterial({
    color: palette.laptop.screen,
    emissive: palette.laptop.screenEmissive,
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.1,
  }),
  laptopBezel: standardMat(palette.laptop.bezel, 0.55, 0.12),
  laptopKeycap: standardMat(palette.laptop.keycap, 0.6, 0.08),
  laptopKeyboardWell: standardMat(palette.laptop.keyboardWell, 0.72, 0.1),

  // Office Chair
  officeChairFrame: new THREE.MeshStandardMaterial({
    color: palette.officeChair.frame,
    roughness: 0.68,
    metalness: 0.06,
    transparent: true,
    opacity: 0.9,
  }),
  officeChairMesh: new THREE.MeshStandardMaterial({
    color: palette.officeChair.mesh,
    roughness: 0.9,
    metalness: 0.02,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  }),
  officeChairCushion: standardMat(palette.officeChair.cushion, 0.92, 0.0),
  officeChairBase: standardMat(palette.officeChair.base, 0.55, 0.18),
  officeChairWheel: standardMat(palette.officeChair.wheel, 0.75, 0.1),
  officeChairCylinder: standardMat(palette.officeChair.cylinder, 0.35, 0.75),
  officeChairArmPad: standardMat(palette.officeChair.armPad, 0.85, 0.02),

  // Bookshelf & Decor
  walnut: standardMat(palette.bookshelf.walnut, 0.72, 0.04),
  walnutDark: standardMat(palette.bookshelf.walnutDark, 0.76, 0.04),
  shelfBackWood: standardMat(palette.bookshelf.backPanel, 0.82, 0.02),
  shelfLightOak: standardMat(palette.bookshelf.lightOak, 0.76, 0.02),
  shelfLightOakTrim: standardMat(palette.bookshelf.lightOakTrim, 0.78, 0.02),
  shelfWarmBeigeBack: standardMat(palette.bookshelf.warmBeigeBack, 0.88, 0.0),
  shelfLedStrip: new THREE.MeshStandardMaterial({
    color: palette.bookshelf.ledStrip,
    emissive: palette.bookshelf.ledStrip,
    emissiveIntensity: 1.35,
    roughness: 0.3,
  }),
  bookMaterials: palette.bookshelf.books.map((c) => standardMat(c, 0.84, 0.02)),
  instancedBookBase: standardMat('#ffffff', 0.84, 0.02),
  binderMaterials: palette.bookshelf.binders.map((c) => standardMat(c, 0.8, 0.04)),
  globeOcean: standardMat(palette.bookshelf.globeOcean, 0.55, 0.08),
  globeLand: standardMat(palette.bookshelf.globeLand, 0.78, 0.02),
  trophyGold: standardMat(palette.bookshelf.trophyGold, 0.28, 0.8),
  vase: standardMat(palette.bookshelf.vase, 0.42, 0.05),
  pictureFrame: standardMat(palette.bookshelf.frameWood, 0.75, 0.03),
  pictureMat: standardMat(palette.bookshelf.pictureMat, 0.92, 0.0),
  pictureArt: standardMat(palette.bookshelf.pictureArt, 0.86, 0.0),

  // Side Cupboard & Desk Props
  cupboardBody: standardMat(palette.cupboard.body, 0.86, 0.01),
  cupboardDrawerFront: standardMat(palette.cupboard.drawerFront, 0.84, 0.01),
  cupboardGapShadow: standardMat(palette.cupboard.gapShadow, 0.95, 0.0),
  cupboardHandleSlot: standardMat(palette.cupboard.handleSlot, 0.45, 0.45),
  cupboardToeKick: standardMat(palette.cupboard.toeKick, 0.88, 0.01),
  penCup: standardMat(palette.cupboard.penCup, 0.55, 0.05),
  pen1: standardMat(palette.cupboard.pen1, 0.6, 0.1),
  pen2: standardMat(palette.cupboard.pen2, 0.6, 0.1),
  pen3: standardMat(palette.cupboard.pen3, 0.6, 0.1),

  // Monitor
  monitorStand: standardMat(palette.monitor.stand, 0.4, 0.5),
  monitorBezel: standardMat(palette.monitor.bezel, 0.52, 0.15),
  monitorBackShell: standardMat(palette.monitor.backShell, 0.58, 0.08),
  monitorVentDark: standardMat(palette.monitor.ventDark, 0.75, 0.1),
  monitorLogoSilver: standardMat(palette.monitor.logoSilver, 0.32, 0.72),

  // Desk Lamp
  deskLampMetal: standardMat(palette.deskLamp.metal, 0.45, 0.4),
  deskLampAccent: standardMat(palette.deskLamp.accent, 0.35, 0.65),
  deskLampBulb: new THREE.MeshStandardMaterial({
    color: palette.deskLamp.bulb,
    emissive: palette.deskLamp.bulb,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  }),

  // Camera prop
  cameraBody: standardMat(palette.cameraProp.body, 0.5, 0.25),
  cameraGrip: standardMat(palette.cameraProp.grip, 0.85, 0.05),
  cameraLens: standardMat(palette.cameraProp.lens, 0.38, 0.45),
  cameraGlass: standardMat(palette.cameraProp.glass, 0.12, 0.2),
  cameraDial: standardMat(palette.cameraProp.dial, 0.32, 0.7),

  // Mug
  mugCeramic: standardMat(palette.mug.ceramic, 0.38, 0.04),
  mugCoffee: standardMat(palette.mug.coffee, 0.22, 0.02),

  // Figurine
  figurineRed: standardMat(palette.figurine.red, 0.32, 0.48),
  figurineGold: standardMat(palette.figurine.gold, 0.28, 0.78),
  figurineCoreBlue: new THREE.MeshStandardMaterial({
    color: palette.figurine.coreBlue,
    emissive: palette.figurine.coreBlue,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  }),
  figurineBase: standardMat(palette.figurine.base, 0.55, 0.25),

  // Paintings
  paintingBlackFrame: standardMat(palette.paintings.blackFrame, 0.62, 0.12),
  paintingWoodFrame: standardMat(palette.paintings.woodFrame, 0.76, 0.03),
  paintingWhiteFrame: standardMat(palette.paintings.whiteFrame, 0.78, 0.02),
  paintingMatWhite: standardMat(palette.paintings.matWhite, 0.92, 0.0),
  pictureLightMetal: standardMat(palette.paintings.pictureLight, 0.34, 0.72),

  // Open Book
  openBookCover: standardMat(palette.openBook.cover, 0.82, 0.02),
  openBookPages: standardMat(palette.openBook.pages, 0.92, 0.0),

  // Iron Man Collector Helmet
  helmetRed: standardMat(palette.helmet.red, 0.25, 0.8),
  helmetGold: standardMat(palette.helmet.gold, 0.25, 0.8),
  helmetGroove: standardMat(palette.helmet.groove, 0.65, 0.35),
  helmetEyeGlow: new THREE.MeshStandardMaterial({
    color: palette.helmet.eyeGlow,
    emissive: palette.helmet.eyeGlow,
    emissiveIntensity: 1.9,
    roughness: 0.18,
  }),
  helmetStand: standardMat(palette.helmet.stand, 0.5, 0.25),

  // Bookshelf Speakers
  speakerCabinet: standardMat(palette.speaker.cabinet, 0.68, 0.12),
  speakerCone: standardMat(palette.speaker.cone, 0.78, 0.08),
  speakerSurround: standardMat(palette.speaker.surround, 0.55, 0.2),
  speakerLed: new THREE.MeshStandardMaterial({
    color: palette.speaker.led,
    emissive: palette.speaker.led,
    emissiveIntensity: 1.3,
    roughness: 0.3,
  }),

  // Gaming Console & Controller
  consoleWhite: standardMat(palette.consoleProp.white, 0.58, 0.06),
  consoleBlack: standardMat(palette.consoleProp.black, 0.45, 0.2),
  controllerPad: standardMat(palette.consoleProp.padDark, 0.72, 0.08),
  controllerBtnA: standardMat(palette.consoleProp.btnA, 0.45, 0.1),
  controllerBtnB: standardMat(palette.consoleProp.btnB, 0.45, 0.1),
  controllerBtnX: standardMat(palette.consoleProp.btnX, 0.45, 0.1),
  controllerBtnY: standardMat(palette.consoleProp.btnY, 0.45, 0.1),

  // Headphone Stand
  headphoneWood: standardMat(palette.headphone.standWood, 0.75, 0.03),
  headphoneMetal: standardMat(palette.headphone.standMetal, 0.32, 0.75),
  headphoneShell: standardMat(palette.headphone.shell, 0.48, 0.25),
  headphoneCushion: standardMat(palette.headphone.cushion, 0.9, 0.02),

  // Wall Clock
  clockRim: standardMat(palette.wallClock.woodRim, 0.74, 0.03),
  clockFace: standardMat(palette.wallClock.faceCream, 0.9, 0.0),
  clockTick: standardMat(palette.wallClock.tick, 0.75, 0.05),
  clockHandDark: standardMat(palette.wallClock.handDark, 0.55, 0.2),
  clockSecondRed: standardMat(palette.wallClock.secondRed, 0.5, 0.15),

  // Overhead Hutch & Desk Storage Boxes
  hutchWood: standardMat(palette.hutch.wood, 0.76, 0.02),
  hutchDoor: standardMat(palette.hutch.door, 0.78, 0.02),
  hutchHandle: standardMat(palette.hutch.handle, 0.4, 0.55),
  hutchJar: standardMat(palette.hutch.jar, 0.45, 0.05),
  deskStorageBox: standardMat(palette.hutch.storageBox, 0.88, 0.02),
  deskStorageLid: standardMat(palette.hutch.storageLid, 0.84, 0.03),

  // Ergonomic Chair v2
  chairV2Frame: standardMat(palette.chairV2.frameWhite, 0.62, 0.05),
  chairV2Mesh: new THREE.MeshStandardMaterial({
    color: palette.chairV2.meshGrey,
    roughness: 0.92,
    metalness: 0.02,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  }),
  chairV2Lattice: standardMat(palette.chairV2.latticeGrey, 0.68, 0.05),
  chairV2Chrome: standardMat(palette.chairV2.chrome, 0.2, 0.9),
  chairV2Mech: standardMat(palette.chairV2.mechDark, 0.5, 0.45),
  chairV2Caster: standardMat(palette.chairV2.casterWheel, 0.78, 0.08),

  // Mark V Collector Helmet
  markVGold: new THREE.MeshStandardMaterial({
    color: palette.helmetMarkV.gold,
    metalness: 1.0,
    roughness: 0.12,
    flatShading: true,
  }),
  markVRed: new THREE.MeshStandardMaterial({
    color: palette.helmetMarkV.red,
    metalness: 0.9,
    roughness: 0.18,
    flatShading: true,
  }),
  markVGroove: standardMat(palette.helmetMarkV.groove, 0.7, 0.3),
  markVEyeGlow: new THREE.MeshStandardMaterial({
    color: palette.helmetMarkV.eyeGlow,
    emissive: palette.helmetMarkV.eyeGlow,
    emissiveIntensity: 3.0,
    roughness: 0.15,
  }),
  markVEarLed: new THREE.MeshStandardMaterial({
    color: palette.helmetMarkV.earLed,
    emissive: palette.helmetMarkV.earLed,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  }),
  markVRemote: standardMat(palette.helmetMarkV.remoteBody, 0.58, 0.18),

  // Curtains & Wall/Baseboard LEDs
  curtainFabric: standardMat(palette.curtains.fabric, 0.94, 0.0),
  curtainBeige: new THREE.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
  }),
  curtainRod: standardMat(palette.curtains.rod, 0.45, 0.55),
  ledWarmStrip: new THREE.MeshStandardMaterial({
    color: palette.ledWarm.strip,
    emissive: palette.ledWarm.strip,
    emissiveIntensity: 1.5,
    roughness: 0.3,
  }),

  // Split AC Unit
  acBody: standardMat(palette.ac.body, 0.46, 0.06),
  acVent: standardMat(palette.ac.vent, 0.72, 0.12),
  acDisplay: standardMat(palette.ac.display, 0.35, 0.1),
  acLedGreen: new THREE.MeshStandardMaterial({
    color: palette.ac.ledGreen,
    emissive: palette.ac.ledGreen,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  }),
  acPipe: standardMat(palette.ac.pipe, 0.65, 0.04),

  // Side Table Props & Pedal Bin
  sideRiser: standardMat(palette.sideTable.riser, 0.76, 0.03),
  canBody: standardMat(palette.sideTable.canBody, 0.32, 0.72),
  canRim: standardMat(palette.sideTable.canRim, 0.25, 0.85),
  concretePot: standardMat(palette.sideTable.concretePot, 0.92, 0.0),
  phoneBody: standardMat(palette.sideTable.phoneBody, 0.42, 0.35),
  phoneScreen: new THREE.MeshStandardMaterial({
    color: palette.sideTable.phoneScreen,
    emissive: palette.sideTable.phoneScreen,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  }),
  earbudsCase: standardMat(palette.sideTable.earbudsCase, 0.38, 0.05),
  notebookCover: standardMat(palette.sideTable.notebookCover, 0.84, 0.02),
  notebookPage: standardMat(palette.sideTable.notebookPage, 0.92, 0.0),
  coasterWood: standardMat(palette.sideTable.coaster, 0.78, 0.02),
  pedalBinBody: standardMat(palette.sideTable.pedalBinBody, 0.34, 0.78),
  pedalBinLid: standardMat(palette.sideTable.pedalBinLid, 0.55, 0.25),
  gameCase1: standardMat(palette.sideTable.gameCase1, 0.55, 0.08),
  gameCase2: standardMat(palette.sideTable.gameCase2, 0.55, 0.08),
  gameCase3: standardMat(palette.sideTable.gameCase3, 0.55, 0.08),
  stickyNote: standardMat(palette.sideTable.stickyNote, 0.92, 0.0),

  // Couch
  couchSlate: standardMat(palette.couch.slate, 0.94, 0.0),
  couchOffWhite: standardMat(palette.couch.offWhite, 0.94, 0.0),
  couchOffWhiteSeam: standardMat(palette.couch.offWhiteSeam, 0.95, 0.0),
  couchLegs: standardMat(palette.couch.legs, 0.72, 0.04),
  couchPillowCream: standardMat(palette.couch.pillowCream, 0.94, 0.0),
  couchPillowSage: standardMat(palette.couch.pillowSage, 0.94, 0.0),
  couchThrow: standardMat(palette.couch.throwTerracotta, 0.94, 0.0),

  // Pool Table
  poolWalnut: standardMat(palette.pool.walnut, 0.65, 0.06),
  poolFelt: new THREE.MeshStandardMaterial({
    color: palette.pool.feltBright,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.0,
    emissive: palette.pool.feltEmissive,
    emissiveIntensity: 0.15,
  }),
  poolPocketDark: standardMat(palette.pool.pocketDark, 0.95, 0.0),
  poolPocketRim: standardMat(palette.pool.pocketRim, 0.6, 0.2),
  poolDiamond: standardMat(palette.pool.diamond, 0.45, 0.08),
  poolCueWood: standardMat(palette.pool.cueWood, 0.62, 0.05),
  poolCueShaft: standardMat(palette.pool.cueShaft, 0.72, 0.02),
  poolChalk: standardMat(palette.pool.chalkBlue, 0.95, 0.0),

  // Plants
  potTerracotta: standardMat(palette.plant.potTerracotta, 0.82, 0.02),
  potCream: standardMat(palette.plant.potCream, 0.5, 0.05),
  potWhite: standardMat(palette.plant.potWhite, 0.45, 0.04),
  potWoven: standardMat(palette.plant.potWoven, 0.92, 0.0),
  potWovenRim: standardMat(palette.plant.potWovenRim, 0.92, 0.0),
  soil: standardMat(palette.plant.soil, 0.95, 0.0),
  leafLight: standardMat(palette.plant.leafLight, 0.82, 0.02),
  leafMid: standardMat(palette.plant.leafMid, 0.82, 0.02),
  leafDark: standardMat(palette.plant.leafDark, 0.84, 0.02),
  instancedLeafBase: new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.76,
    metalness: 0.02,
    side: THREE.DoubleSide,
  }),
  proceduralLeafVertexColor: new THREE.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    roughness: 0.74,
    metalness: 0.02,
    side: THREE.DoubleSide,
  }),
};
