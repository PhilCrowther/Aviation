/*******************************************************************************
*
*	ANIM MD5 MODULE
*
********************************************************************************

Copyright 2017-27, Phil Crowther <phil@philcrowther.com>
Licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License.
Version dated 1 Jan 2027

@fileoverview
A three.js class-type module for animating a Sopwith Camel aircraft model
See http://philcrowther.com/Aviation for more details.
*/

/*******************************************************************************
*
*	IMPORTS
*
*******************************************************************************/

import {
	AnimationClip,
	AnimationMixer,
	BufferGeometry,
	Line,
	LineBasicNodeMaterial,
	LinearFilter,
	LinearMipMapLinearFilter,
	Mesh,
	MeshBasicNodeMaterial,
	PositionalAudio,
	RGBAFormat,
	SphereGeometry,
	Vector3,
} from 'three';
import {color,texture} from "three/tsl";

/*******************************************************************************
*
*	VARIABLES
*
*******************************************************************************/

//= 1. MAIN VARIABLES ==========//==============================================

//- CONSTANTS ------------------//----------------------------------------------
let	DLTime = 1/60;				// Delta Time (1/60 seconds)
//-	Conversions
const DegRad = Math.PI/180;		// Convert Degrees to Radians
const RadDeg = 180/Math.PI;		// Convert Radians to Degrees
const Ft2Mtr = 0.3048;			// Convert Feet to Meters (exact)
const Mtr2Ft = 1/Ft2Mtr;		// Meters to Feet
const Km2Mil = 0.621371;

/*******************************************************************************
*
*	PROGRAM
*
*******************************************************************************/

//= LOAD AIR EXTERNAL ==========================================================

//-	Load Airplane Model --------//----------------------------------------------
function loadAirExt(air_,mxr_,anm_,gen_) {
	gen_.gltfLd.load(mxr_.Src, function (gltf) {
		gltf.scene.traverse(function (child) {
			if (child.isMesh) {
				child.castShadow = true;
				child.receiveShadow = true;
			}
			if (
				child.name == "int_glass"		||
				child.name == "int_glass_grn"	||
				child.name == "ixt_controls"	||
				child.name == "ixt_seatFL"		||
				child.name == "ixt_seatFR"		||
				child.name == "ixt_seatRL"		||
				child.name == "ixt_seatRR")
			{
				child.castShadow = false;
				child.receiveShadow = false;
			}
		});
		mxr_.Adr = gltf.scene;
		mxr_.Adr.rotation.order = "YXZ";
		// Animations ----------------------------------------------------------
		// Main Rotor - Bank
		let clip = AnimationClip.findByName(gltf.animations, "rotor_bankAction");
		mxr_.RtrK = new AnimationMixer(mxr_.Adr);
		let actun = mxr_.RtrK.clipAction(clip);
		actun.play();
		if (mxr_.RtrK) mxr_.RtrK.setTime(anm_.bnkprp/anm_.anmfps);
		// Main Rotor - Pitch
		clip = AnimationClip.findByName(gltf.animations, "rotor_pitchAction");
		mxr_.RtrP = new AnimationMixer(mxr_.Adr);
		actun = mxr_.RtrP.clipAction(clip);
		actun.play();
		if (mxr_.RtrP) mxr_.RtrP.setTime(anm_.pitprp/anm_.anmfps);
		// Main Rotor - Blades
		clip = AnimationClip.findByName(gltf.animations, "rotor_bladesAction");
		mxr_.RtrB = new AnimationMixer(mxr_.Adr);
		actun = mxr_.RtrB.clipAction(clip);
		actun.play();
		if (mxr_.RtrB) mxr_.RtrB.setTime(anm_.spnprp/anm_.anmfps);
		// Main Rotor - Vertical
		clip = AnimationClip.findByName(gltf.animations, "rotor_hubAction");
		mxr_.RtrV = new AnimationMixer(mxr_.Adr);
		actun = mxr_.RtrV.clipAction(clip);
		actun.play();
		if (mxr_.RtrV) mxr_.RtrV.setTime(anm_.spnprp/anm_.anmfps);	
		// Tail Rotor
		clip = AnimationClip.findByName(gltf.animations, "rotor_tailAction");
		mxr_.RtrT = new AnimationMixer(mxr_.Adr);
		actun = mxr_.RtrT.clipAction(clip);
		actun.play();
		if (mxr_.RtrT) mxr_.RtrT.setTime(anm_.spnrtr/anm_.anmfps);
		//- Save
		air_.AirObj.add(mxr_.Adr);
		mxr_.Adr.visible = true;
	});
}

//= LOAD AIR INTERNAL ==========================================================

//-	Load Airplane Model --------//----------------------------------------------
function loadAirInt(air_,vxr_,anm_,gen_,gau_,cmp_) {
	gen_.gltfLd.load(vxr_.Src, function (gltf) {
		gltf.scene.traverse(function (child) {
			if (child.isMesh) {
				child.castShadow = true;
				child.receiveShadow = true;
			}
			if (
				child.name == "int_glass"		||
				child.name == "int_glass_grn"	||
				child.name == "ixt_controls"	||
				child.name == "ixt_seatsL"		||
				child.name == "ixt_seatsR"
				)
			{
				child.castShadow = false;
				child.receiveShadow = false;
			}
		});
		vxr_.Adr = gltf.scene;
		vxr_.Adr.rotation.order = "YXZ";
		// Animations ----------------------------------------------------------
		// Main Rotor - Bank
		let clip = AnimationClip.findByName(gltf.animations, "rotor_bankAction");
		vxr_.RtrK = new AnimationMixer(vxr_.Adr);
		let actun = vxr_.RtrK.clipAction(clip);
		actun.play();
		if (vxr_.RtrK) vxr_.RtrK.setTime(anm_.bnkprp/anm_.anmfps);
		// Main Rotor - Pitch
		clip = AnimationClip.findByName(gltf.animations, "rotor_pitchAction");
		vxr_.RtrP = new AnimationMixer(vxr_.Adr);
		actun = vxr_.RtrP.clipAction(clip);
		actun.play();
		if (vxr_.RtrP) vxr_.RtrP.setTime(anm_.pitprp/anm_.anmfps);
		// Main Rotor - Blades
		clip = AnimationClip.findByName(gltf.animations, "rotor_bladesAction");
		vxr_.RtrB = new AnimationMixer(vxr_.Adr);
		actun = vxr_.RtrB.clipAction(clip);
		actun.play();
		if (vxr_.RtrB) vxr_.RtrB.setTime(anm_.spnprp/anm_.anmfps);
		// Main Rotor - Vertical
		clip = AnimationClip.findByName(gltf.animations, "rotor_hubAction");
		vxr_.RtrV = new AnimationMixer(vxr_.Adr);
		actun = vxr_.RtrV.clipAction(clip);
		actun.play();
		if (vxr_.RtrV) vxr_.RtrV.setTime(anm_.spnprp/anm_.anmfps);	
		//- Save
		air_.AirObj.add(vxr_.Adr);
		vxr_.Adr.visible = false;
		// Attitude Indicator
		loadAtITxt(gen_,gau_);
		// Gauge Pointers
		gau_.SpdPtr = makeLines(gau_.SpdXYZ,gau_.SpdPos);
		gau_.panel.add(gau_.SpdPtr);
		gau_.AltPtr = makeLines(gau_.AltXYZ,gau_.AltPos);
		gau_.panel.add(gau_.AltPtr);
		gau_.Al2Ptr = makeLines(gau_.Al2XYZ,gau_.Al2Pos);
		gau_.panel.add(gau_.Al2Ptr);
		gau_.VSIPtr = makeLines(gau_.VSIXYZ,gau_.VSIPos);
		gau_.panel.add(gau_.VSIPtr);
		// Load and Attach External Objects
		loadCompass(air_,vxr_,anm_,gen_,cmp_);
	});
}

//- LOAD ATI ----------------------//-------------------------------------------
function loadAtITxt(gen_,gau_) {
	// Attitude Indicator
	gen_.txtrLd.load(gau_.AtITxt,function(txt) {
		txt.format = THREE.RGBAFormat;
		txt.magFilter = THREE.LinearFilter;
		txt.minFilter = THREE.LinearMipMapLinearFilter;
		txt.needsUpdate = true;
		gau_.AtITxt = txt;
		let geoAtI = new THREE.SphereGeometry(0.03,32,16);
		geoAtI.rotateY(-90*DegRad);
		geoAtI.rotateX(-12.5*DegRad);
		let matAtI = new THREE.MeshBasicNodeMaterial({colorNode: texture(gau_.AtITxt)});
		gau_.AtIMsh = new THREE.Mesh(geoAtI, matAtI);
		gau_.AtIMsh.receiveShadow = true;
		gau_.panel.add(gau_.AtIMsh);
		gau_.AtIMsh.position.copy(gau_.AtIPos);
		gau_.AtIMsh.rotation.order = "YXZ";
	});
}

//- MAKE INSTRUMENT POINTERS ------//-------------------------------------------

function makeLines(LinXYZ,LinPos) {
	let airmat = new LineBasicNodeMaterial({colorNode: color("white")});
	let points = [];
	points.push(new Vector3(0,0,0));
	points.push(LinXYZ);
	let geometry = new BufferGeometry().setFromPoints(points);
	let line = new Line(geometry,airmat);
	line.receiveShadow = true;
	line.position.copy(LinPos);
	return line;
}

//- COMPASS --------------------//----------------------------------------------

function loadCompass(air_,vxr_,anm_,gen_,cmp_) {
	gen_.gltfLd.load(cmp_.FNm, function (gltf) {
		cmp_.Adr = gltf.scene;
		cmp_.Adr.rotation.order = "YXZ";
		cmp_.Adr.position.z = cmp_.Pos.z;
		cmp_.Adr.position.y = cmp_.Pos.y;
		// Animations ----------------------------------------------------------
		let clip = AnimationClip.findByName(gltf.animations, "compass_wheelAction");
		cmp_.Anm = new AnimationMixer(cmp_.Adr);
		let actun = cmp_.Anm.clipAction(clip);
		actun.play();
		if (cmp_.Anm) cmp_.Anm.setTime(air_.AirRot.y/anm_.anmfps);
		// Attach to Internal Model
		vxr_.Adr.add(cmp_.Adr);
	});
}

//= MOVE AIR OBJECT ============//==============================================

function moveAirObj(air_,mxr_,vxr_,anm_,cam_) {
	//- Animations -------------------------------------------------------------
	moveAirCom(air_,anm_);
	if (!cam_.CamFlg) { 		// External View
		// Rotors - Speed
		if (mxr_.RtrB) mxr_.RtrB.setTime(anm_.spnprp/anm_.anmfps); // Main Rotor Blades
		if (mxr_.RtrV) mxr_.RtrV.setTime(anm_.spnprp/anm_.anmfps); // Main Rotor Hub
		if (mxr_.RtrT) mxr_.RtrT.setTime(anm_.spnprp/anm_.anmfps); // Tail Rotor
		// Main Rotor Blades - Pitch
		if (mxr_.RtrP) mxr_.RtrP.setTime(anm_.pitprp/anm_.anmfps);
		// Main Rotor Blades - Bank
		if (mxr_.RtrK) mxr_.RtrK.setTime(anm_.bnkprp/anm_.anmfps);
	}
	if (cam_.CamFlg) { 			// Internal View
		// Rotors - Speed
		if (vxr_.RtrB) vxr_.RtrB.setTime(anm_.spnprp/anm_.anmfps); // Main Rotor Blades
		if (vxr_.RtrV) vxr_.RtrV.setTime(anm_.spnprp/anm_.anmfps); // Main Rotor Hub
		// Main Rotor Blades - Pitch
		if (vxr_.RtrP) vxr_.RtrP.setTime(anm_.pitprp/anm_.anmfps);
		// Main Rotor Blades - Bank
		if (vxr_.RtrK) vxr_.RtrK.setTime(anm_.bnkprp/anm_.anmfps);
		// Compass
		if (cmp_.Anm) cmp_.Anm.setTime(air_.AirRot.y/anm_.anmfps);
	}
	//- Instruments ------------------------------------------------------------
	if (cam_.CamFlg) chngInst();
}

//- MOVE COMMON ANIMATION ------//----------------------------------------------

function moveAirCom(air_,anm_) {
	// Rotors - Speed
	anm_.spnprp = Mod360(anm_.spnprp - 33);
	// Main Rotor Blades - Pitch
	anm_.pitprp = 180 + air_.AirRot.x * 179 / 5;
	if (anm_.pitprp > 359) anm_.pitprp = 359; // Limit Max
	if (anm_.pitprp < 1) anm_.pitprp = 1; // Limit Min
	air_.RtrAng.x = 5*(anm_.pitprp-180)/180;
	air_.RtrDif.x = air_.RtrAng.x - air_.RtrOld.x;
	air_.RtrOld.x = air_.RtrAng.x;
	// Pitch - exclude first 5 degrees
	let PitDfR = PoM360(air_.RtrAng.x);
	if (PitDfR > 0) {
		PitDfR = PitDfR - 5;
		if (PitDfR < 0) PitDfR = 0;
	}
	if (PitDfR < 0) {
		PitDfR = PitDfR + 5;
		if (PitDfR > 0) PitDfR = 0;
	}
	air_.AirObj.rotation.x = Mod360(air_.AirObj.rotation.x * RadDeg - PitDfR) * DegRad; // Bank
	
	// Main Rotor Blades - Bank
	anm_.bnkprp = 180 + PoM360(air_.AirRot.z) * 179 / 5;
	if (anm_.bnkprp > 359) anm_.bnkprp = 359; // Limit Max
	if (anm_.bnkprp < 1) anm_.bnkprp = 1; // Limit Min
	air_.RtrAng.z = 5*(anm_.bnkprp-180)/180;
	air_.RtrDif.z = air_.RtrAng.z - air_.RtrOld.z;
	air_.RtrOld.z = air_.RtrAng.z;
		
	// Bank - exclude first 5 degrees
	let BnkDfR = PoM360(air_.RtrAng.z);
	if (BnkDfR > 0) {
		BnkDfR = BnkDfR - 5;
		if (BnkDfR < 0) BnkDfR = 0;
	}
	if (BnkDfR < 0) {
		BnkDfR = BnkDfR + 5;
		if (BnkDfR > 0) BnkDfR = 0;
	}
	air_.AirObj.rotation.z = Mod360(air_.AirObj.rotation.z * RadDeg + 360 - BnkDfR) * DegRad; // Bank
}

//- INSTRUMENTS
function chngInst() {
	// 1. AirSpeed
//	let Spd = air_.SpdKPH*Km2Mil;
	let Spd = air_.SpdKPH*0.539957;		// Convert KPH to Knots
	// deg = -(d0+(s1-s0)*(d1-d0)/(s1-s0))
	// 020 kts = -010 deg; deg =      -spd     *10/20 Rate 1
	// 040 kts = -045 deg; deg = -010-(spd-020)*35/20 Rate 2
	// 060 kts = -095 deg; deg = -045-(spd-040)*50/20 Rate 3
	// 080 kts = -147 deg; deg = -095-(spd-060)*52/20
	// 100 kts = -197 deg; deg = -147-(spd-080)*50/20
	// 120 kts = -247 deg;					   *50/20
	// 140 kts = -297 deg;					   *50/20
	// 160 kts = -347 deg;					   *50/20
	let SpdD = -Spd*10/20;	// Spd = 0-20
	if (Spd>40) SpdD = -(45+(Spd-40)*50/20); // Spd = 40-160
	else if (Spd>20) SpdD = -(10+(Spd-20)*35/20); // Spd = 20-40
	SpdD = SpdD*DegRad;
	gau_.SpdPtr.rotation.set(0,0,SpdD)
	// 2. Attitude Indicator
	gau_.AtIMsh.rotation.x = air_.AirRot.x * DegRad;
	gau_.AtIMsh.rotation.z = (air_.AirRot.z+5) * DegRad;
	gau_.AtIMsh.rotation.y = -21 * DegRad;
	// 3. Altimeter
	let Alt = air_.MapPos.y*Mtr2Ft/10000;
	let AltD = -Mod360(Alt*360)*DegRad;
	gau_.AltPtr.rotation.set(0,0,AltD);
	let Al2 = air_.MapPos.y*Mtr2Ft/1000;
	let Al2D = -Mod360(Al2*360)*DegRad;
	gau_.Al2Ptr.rotation.set(0,0,Al2D);
	// 4. Turn Coordinator
//	let Trn = air_.HdgDif;
//	if (Trn > 7.5) Trn = 7.5;
//	if (Trn < -7.5) Trn = -7.5;
//	let TrnD = -(Trn*1296/180)*DegRad;		// Std Rate = 3 deg/sec
//	gau_.TrnPtr.rotation.set(0,0,TrnD);		
	// 5. Heading
//	let Hdg = air_.AirRot.y;
//	let HdgD =-Hdg*DegRad;
//	gau_.HdgPtr.rotation.set(0,0,HdgD);
	// 6. VSI
	let VSI = air_.MapSpd.y*Mtr2Ft*60/tim_.DLTime;	// Vertical Speed (fpm)
	if (VSI > 3000) VSI = 3000;
	if (VSI < -3000) VSI = -3000;
	let VSID = -(VSI*180/3000)*DegRad;
	gau_.VSIPtr.rotation.set(0,0,VSID);	
}

/*******************************************************************************
*
*	SOUNDS
*
*******************************************************************************/

//= LOAD SOUNDS ================================================================

function loadMySong(air_,mys_,myg_,gen_) {
	// Engine Sounds ............................................................
	air_.AirObj.add(mys_.AirMsh);
	mys_.AirMsh.position.z = -5;
	let RefDst = 25;			// Reference distance for Positional Audio
	// Engine - Idle
	mys_.IdlSnd = new PositionalAudio(gen_.listnr);
	gen_.audoLd.load(mys_.IdlSrc,function(buffer) {
		mys_.IdlSnd.setBuffer(buffer);
		init1Sound(mys_.IdlSnd,RefDst,0,1,1,mys_.AirMsh);		
	});
	// Engine
	mys_.EngSnd = new PositionalAudio(gen_.listnr);
	gen_.audoLd.load(mys_.EngSrc,function(buffer) {
		mys_.EngSnd.setBuffer(buffer);
		init1Sound(mys_.EngSnd,RefDst,0,1,1,mys_.AirMsh);		
	});
	// My Guns (Center) .........................................................
	myg_.SndPtr[0] = new PositionalAudio(gen_.listnr);
	gen_.audoLd.load(myg_.SndSrc,function(buffer) {
		myg_.SndPtr[0].setBuffer(buffer);
		init1Sound(myg_.SndPtr[0],RefDst,0,1,1,myg_.SndMsh[0]);
		air_.AirObj.add(myg_.SndMsh[0]);
	});	
	// My Guns (Left and Rite)
	let xoff = 0.14417;
	for (let n = 0; n < myg_.ObjNum; n ++) {
		myg_.SndPtr[n] = new PositionalAudio(gen_.listnr);
		gen_.audoLd.load(myg_.SndSrc,function(buffer) {
			myg_.SndPtr[n].setBuffer(buffer);
			init1Sound(myg_.SndPtr[n],RefDst,0,1,1,myg_.SndMsh[n]);
			xoff = -xoff;
			myg_.SndMsh[n].position.x = xoff;
			air_.AirObj.add(myg_.SndMsh[n]);
		});
	}
	//- Set Flag
	gen_.LodSnd = 1;
}

//- INIT 1 SOUND ---------------//-----------------------------------------------

//- Positional Audio
function init1Sound(dest,dist,volm,rate,loop,link) {
	dest.setRefDistance(dist);	// Position
	dest.setVolume(volm);
	dest.playbackRate = rate;
	if (loop) dest.setLoop(true);
	link.add(dest);
}

//- Positional Audio
function init2Sound(dest,dist,volm,rate,loop) {
	dest.setRefDistance(dist);	// Position
	dest.setVolume(volm);
	dest.playbackRate = rate;
	if (loop) dest.setLoop(true);
}

//- Audio
function initASound(dest,volm,rate) {
	dest.setVolume(volm);
	dest.playbackRate = rate;
}

//= MOVE SOUNDS ================================================================

function moveMySong(air_,mys_,myg_) {
	// Switch Between Idle and Engine Sounds
	if (air_.PwrPct < .25 && mys_.EngSnd.isPlaying) {
		mys_.IdlSnd.play();
		mys_.EngSnd.stop();
	}
	if (air_.PwrPct >= .25 && mys_.IdlSnd.isPlaying) {
		mys_.IdlSnd.stop();
		mys_.EngSnd.play();
	}
	// Idle Sound
	if (mys_.IdlSnd.isPlaying) mys_.IdlSnd.setVolume(mys_.IdlVol);
	else {mys_.IdlSnd.setVolume(0);}
	// My Engine
	if (mys_.EngSnd.isPlaying) mys_.EngSnd.setVolume(mys_.EngVol + air_.PwrPct * 0.05); // Range = .1 to .2
	else {mys_.EngSnd.setVolume(0);};
	mys_.EngSnd.setPlaybackRate(1 + air_.PwrPct * 0.5); // Range = 1 to 1.5
	// My Guns
	for (let n = 0; n < myg_.ObjNum; n ++) {myg_.SndPtr[n].setVolume(myg_.SndVol);}
}

//= PLAY SOUNDS ================================================================
// This leaves gen_.SndFlg = 1 and gen_.MYGFlg unchanged.

function playMySong(mys_,myg_,gen_) {	
	if (!mys_.IdlSnd.isPlaying) mys_.IdlSnd.play(); // Idle
	if (!mys_.EngSnd.isPlaying) mys_.EngSnd.play(); // Engine
	for (let n = 0; n < myg_.ObjNum; n ++) {if (gen_.MYGFlg && !myg_.SndPtr[n].isPlaying) myg_.SndPtr[n].play();}
}

//= STOP SOUNDS ================================================================
// This leaves gen_.SndFlg = 1 and gen_.MYGFlg unchanged.

function stopMySong(mys_,myg_) {	
	if (mys_.IdlSnd.isPlaying) mys_.IdlSnd.stop(); // Idle
	if (mys_.EngSnd.isPlaying) mys_.EngSnd.stop(); // Engine
	for (let n = 0; n < myg_.ObjNum; n ++) {if (myg_.SndPtr[n].isPlaying) myg_.SndPtr[n].stop();}
}


/*******************************************************************************
*
*	SUBROUTINES
*
*******************************************************************************/

/* Converts degrees to 360 */
function Mod360(deg) {
	while (deg < 0) deg = deg + 360;	// Make deg a positive number
	deg = deg % 360;					// Compute remainder of any number divided by 360
return deg;}

/*******************************************************************************
*
*	EXPORTS
*
*******************************************************************************/

export {loadAirExt,loadAirInt,moveAirObj,loadMySong,moveMySong,playMySong,stopMySong};

/*******************************************************************************
*
*	REVISIONS
*
********************************************************************************

261231:	Create

*/
