/*
Project: ahmed ropot
Single-file Expo React Native app (App.js)
Goal: UI matching your picture: left joystick, right action buttons (X, Y, car icons), sliders in center, Connect buttons for Bluetooth & Wi‑Fi.
App icon: letter "A" (set in app.json when building)

INSTRUCTIONS (how to run):
1) Install Expo CLI: npm install -g expo-cli
2) Create project folder and copy this file as App.js
3) Install deps:
   expo install react-native-gesture-handler react-native-reanimated @react-native-community/slider
   npm install react-native-ble-plx socket.io-client
4) Run with: expo start
5) For Bluetooth: this code uses react-native-ble-plx - you'll need to configure Android permissions when building (see README below).

NOTE: This sample provides working UI and stubbed sendCommand(command) function that sends via the currently selected transport (Bluetooth or Wi‑Fi). Fill connection details according to your robot module (HC-05 for classic Bluetooth requires native modules not Web Bluetooth).

*/

import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, PanResponder, Dimensions, Alert } from 'react-native';
import Slider from '@react-native-community/slider';

const { width, height } = Dimensions.get('window');
const JOY_SIZE = 140;

export default function App() {
  const [mode, setMode] = useState('idle'); // 'idle' | 'bluetooth' | 'wifi'
  const [connected, setConnected] = useState(false);
  const [slider1, setSlider1] = useState(50);
  const [slider2, setSlider2] = useState(50);
  const joystick = useRef({ x: 0, y: 0 });

  // placeholder: transport selection
  const [transport, setTransport] = useState('none'); // 'bluetooth' or 'wifi'

  // Send command to robot (either via Bluetooth or via Wi‑Fi socket)
  const sendCommand = (cmd) => {
    // Replace this with your actual send logic
    if (transport === 'bluetooth') {
      // TODO: send via BLE or classic BT library
      console.log('[BT SEND]', cmd);
      Alert.alert('BT send', cmd);
    } else if (transport === 'wifi') {
      // TODO: send via websocket/socket.io
      console.log('[WIFI SEND]', cmd);
      Alert.alert('Wi-Fi send', cmd);
    } else {
      console.log('[NO TRANSPORT] cmd=', cmd);
      Alert.alert('Not connected', 'Choose Bluetooth or Wi‑Fi first');
    }
  };

  // Joystick pan responder
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {},
      onPanResponderMove: (evt, gestureState) => {
        // map gesture to -1 .. 1
        const dx = gestureState.dx;
        const dy = gestureState.dy;
        const normX = Math.max(-1, Math.min(1, dx / (JOY_SIZE / 2)));
        const normY = Math.max(-1, Math.min(1, dy / (JOY_SIZE / 2)));
        joystick.current = { x: normX, y: normY };
        // For simple mapping, send directional commands
        const x = joystick.current.x; const y = joystick.current.y;
        // Build a command string (example: J:x,y)
        sendCommand(`J:${x.toFixed(2)},${y.toFixed(2)}`);
      },
      onPanResponderRelease: () => {
        joystick.current = { x: 0, y: 0 };
        sendCommand('J:0,0');
      }
    })
  ).current;

  // Action button handlers
  const handleFL = () => sendCommand('F-L');
  const handleFR = () => sendCommand('F-R');
  const handleBL = () => sendCommand('B-L');
  const handleBR = () => sendCommand('B-R');
  const handleX = () => sendCommand('X');
  const handleY = () => sendCommand('Y');
  const handleCar1 = () => sendCommand('C1');
  const handleCar2 = () => sendCommand('C2');

  // Connectivity stubs
  const connectBluetooth = async () => {
    // TODO: implement BLE/classic BT connection using react-native-ble-plx or native module
    setTransport('bluetooth');
    setConnected(true);
    Alert.alert('Bluetooth', 'Pretend connected (implement real code)');
  };
  const connectWifi = async () => {
    // TODO: implement socket connection to robot IP
    setTransport('wifi');
    setConnected(true);
    Alert.alert('Wi‑Fi', 'Pretend connected (implement real code)');
  };

  return (
    <View style={styles.container}>
      {/* Header with app icon A and name */}
      <View style={styles.header}>
        <View style={styles.iconA}><Text style={styles.iconAText}>A</Text></View>
        <Text style={styles.title}>ahmed ropot</Text>
        <View style={styles.connectRow}>
          <TouchableOpacity style={[styles.connBtn, transport==='bluetooth' && styles.connActive]} onPress={connectBluetooth}>
            <Text style={styles.connText}>Bluetooth</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.connBtn, transport==='wifi' && styles.connActive]} onPress={connectWifi}>
            <Text style={styles.connText}>Wi‑Fi</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainRow}>
        {/* Left joystick area */}
        <View style={styles.leftCol}>
          <View style={styles.joyWrapper} {...panResponder.panHandlers}>
            <View style={styles.joyBase}>
              <Text style={styles.joyLabel}>◀</Text>
            </View>
          </View>
        </View>

        {/* Center controls (sliders) */}
        <View style={styles.centerCol}>
          <Slider style={{ width: 180, height: 40 }} minimumValue={0} maximumValue={100} value={slider1}
            onValueChange={(v)=>{ setSlider1(v); sendCommand(`S1:${Math.round(v)}`); }} />
          <Slider style={{ width: 180, height: 40 }} minimumValue={0} maximumValue={100} value={slider2}
            onValueChange={(v)=>{ setSlider2(v); sendCommand(`S2:${Math.round(v)}`); }} />
        </View>

        {/* Right buttons column */}
        <View style={styles.rightCol}>
          <View style={styles.topRowRight}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleFL}><Text style={styles.actionText}>F-L</Text></TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleFR}><Text style={styles.actionText}>F-R</Text></TouchableOpacity>
          </View>

          <View style={styles.middleRowRight}>
            <TouchableOpacity style={styles.roundBtn} onPress={handleX}><Text style={styles.roundText}>X</Text></TouchableOpacity>
            <View style={{width:12}} />
            <TouchableOpacity style={styles.roundBtn} onPress={handleY}><Text style={styles.roundText}>Y</Text></TouchableOpacity>
          </View>

          <View style={styles.bottomRowRight}>
            <TouchableOpacity style={styles.carBtn} onPress={handleCar1}><Text style={styles.carText}>🚗</Text></TouchableOpacity>
            <TouchableOpacity style={styles.carBtn} onPress={handleCar2}><Text style={styles.carText}>🚙</Text></TouchableOpacity>
          </View>

          <View style={styles.fbRow}>
            <TouchableOpacity style={styles.smallBtn} onPress={handleBL}><Text>BL</Text></TouchableOpacity>
            <TouchableOpacity style={styles.smallBtn} onPress={handleBR}><Text>BR</Text></TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.footer}><Text style={{color:'#666'}}>Transport: {transport} · Connected: {connected ? 'yes' : 'no'}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor: '#0b0b0b', paddingTop:40, paddingHorizontal:12 },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:12 },
  iconA: { width:48, height:48, borderRadius:10, backgroundColor:'#1e90ff', alignItems:'center', justifyContent:'center' },
  iconAText: { color:'#fff', fontSize:26, fontWeight:'700' },
  title: { color:'#fff', fontSize:18, fontWeight:'700' },
  connectRow: { flexDirection:'row' },
  connBtn: { padding:8, marginLeft:8, borderRadius:8, backgroundColor:'#222' },
  connActive: { backgroundColor:'#2e8b57' },
  connText: { color:'#fff' },

  mainRow: { flex:1, flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  leftCol: { width: 140, alignItems:'center', justifyContent:'center' },
  centerCol: { flex:1, alignItems:'center', justifyContent:'center' },
  rightCol: { width:160, alignItems:'center', justifyContent:'center' },

  joyWrapper: { width: JOY_SIZE, height: JOY_SIZE, alignItems:'center', justifyContent:'center' },
  joyBase: { width: JOY_SIZE-20, height: JOY_SIZE-20, borderRadius: (JOY_SIZE-20)/2, backgroundColor:'#111', borderWidth:2, borderColor:'#333', alignItems:'center', justifyContent:'center' },
  joyLabel: { color:'#555', fontSize:36 },

  topRowRight: { flexDirection:'row', marginBottom:18 },
  actionBtn: { backgroundColor:'#222', paddingHorizontal:16, paddingVertical:8, borderRadius:8, marginHorizontal:6 },
  actionText: { color:'#fff', fontWeight:'700' },

  middleRowRight: { flexDirection:'row', marginBottom:18 },
  roundBtn: { width:56, height:56, borderRadius:28, backgroundColor:'#222', alignItems:'center', justifyContent:'center' },
  roundText: { color:'#0f0', fontWeight:'800', fontSize:20 },

  bottomRowRight: { flexDirection:'row', marginBottom:12 },
  carBtn: { width:48, height:48, borderRadius:8, backgroundColor:'#222', alignItems:'center', justifyContent:'center', marginHorizontal:6 },
  carText: { fontSize:20 },

  fbRow: { flexDirection:'row', marginTop:6 },
  smallBtn: { padding:8, backgroundColor:'#222', marginHorizontal:6, borderRadius:6 },

  footer: { height:40, alignItems:'center', justifyContent:'center' }
});
