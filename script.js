
// ==========================================
// MICRO QUEST : ผจญภัยโลกไมโครคอนโทรลเลอร์
// TECH LAB ADVENTURE
// ระบบคะแนนรายบุคคล + คะแนนเฉลี่ยรายทีม
// คะแนนข้อละ 1 คะแนน / เวลาข้อละ 15 วินาที
// คะแนนเต็ม 20 คะแนนต่อคน
// ==========================================


// 1. FIREBASE CONFIG

const firebaseConfig = {
    apiKey: "AIzaSyAIYmJp5yzoR27emoJjPLmzwKy1iTrrRV",
    authDomain: "micro-quest-84703.firebaseapp.com",
    databaseURL: "https://micro-quest-84703-default-rtdb.firebaseio.com",
    projectId: "micro-quest-84703",
    storageBucket: "micro-quest-84703.firebasestorage.app",
    messagingSenderId: "454213694285",
    appId: "1:454213694285:web:3627589fe932b2c8aa3d04",
    measurementId: "G-2QX03FHE4J"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const database = firebase.database();


// 2. GAME SETTINGS

const TOTAL_STAGES = 4;
const QUESTIONS_PER_STAGE = 5;
const QUESTION_TIME = 15;
const POINTS_PER_QUESTION = 1;
const MAX_SCORE = TOTAL_STAGES * QUESTIONS_PER_STAGE;


// 3. GAME VARIABLES

let currentRole = "";
let currentUser = null;

let roomCode = "";
let playerName = "";
let playerTeam = "";

let currentStage = 0;
let currentQuestion = 0;

let totalScore = 0;

let stageScores = [0, 0, 0, 0];
let stageCorrect = [0, 0, 0, 0];

let timeLeft = QUESTION_TIME;

let timerInterval = null;
let advanceTimeout = null;

let answered = false;
let gameStarted = false;
let playerFinished = false;

let soundEnabled = true;
let speechEnabled = true;

let studentsListener = null;


// 4. STAGE INFORMATION

const stages = [
    {
        name: "MICRO WORLD",
        description: "พื้นฐานไมโครคอนโทรลเลอร์",
        questions: [
            {
                q: "ไมโครคอนโทรลเลอร์คืออะไร?",
                a: [
                    "อุปกรณ์ควบคุมขนาดเล็กที่มีหน่วยประมวลผลอยู่ภายใน",
                    "อุปกรณ์สำหรับเก็บพลังงานไฟฟ้า",
                    "อุปกรณ์สำหรับเพิ่มแรงดันไฟฟ้า",
                    "อุปกรณ์สำหรับแปลงกระแสไฟฟ้า"
                ],
                correct: 0,
                explain: "ไมโครคอนโทรลเลอร์เป็นวงจรรวมที่ประกอบด้วยหน่วยประมวลผล หน่วยความจำ และพอร์ตอินพุต/เอาต์พุต"
            },
            {
                q: "ส่วนใดทำหน้าที่ประมวลผลคำสั่งในไมโครคอนโทรลเลอร์?",
                a: [
                    "CPU",
                    "LED",
                    "Resistor",
                    "Switch"
                ],
                correct: 0,
                explain: "CPU ทำหน้าที่ประมวลผลและควบคุมการทำงานตามคำสั่งของโปรแกรม"
            },
            {
                q: "หน่วยความจำใดใช้เก็บโปรแกรมของไมโครคอนโทรลเลอร์?",
                a: [
                    "Flash Memory",
                    "Speaker",
                    "Motor",
                    "Relay"
                ],
                correct: 0,
                explain: "Flash Memory ใช้เก็บโปรแกรมและข้อมูลที่ต้องการคงอยู่แม้ปิดแหล่งจ่ายไฟ"
            },
            {
                q: "อุปกรณ์ใดเป็นตัวอย่างของไมโครคอนโทรลเลอร์?",
                a: [
                    "Arduino Uno",
                    "หลอดไฟฟ้า",
                    "ฟิวส์",
                    "เบรกเกอร์"
                ],
                correct: 0,
                explain: "Arduino Uno ใช้ไมโครคอนโทรลเลอร์ ATmega328P เป็นตัวควบคุมหลัก"
            },
            {
                q: "ไมโครคอนโทรลเลอร์สามารถนำไปใช้กับงานใด?",
                a: [
                    "ระบบควบคุมอัตโนมัติ",
                    "งานตกแต่งอาคารเท่านั้น",
                    "งานก่อสร้างถนนเท่านั้น",
                    "งานพิมพ์เอกสารเท่านั้น"
                ],
                correct: 0,
                explain: "ไมโครคอนโทรลเลอร์สามารถนำไปใช้ควบคุมระบบอัตโนมัติและอุปกรณ์อิเล็กทรอนิกส์ได้หลากหลาย"
            }
        ]
    },
    {
        name: "ARDUINO ZONE",
        description: "รู้จักบอร์ด Arduino และส่วนประกอบ",
        questions: [
            {
                q: "บอร์ด Arduino Uno ใช้ไมโครคอนโทรลเลอร์รุ่นใด?",
                a: [
                    "ATmega328P",
                    "PIC16F877A",
                    "ESP8266",
                    "8051"
                ],
                correct: 0,
                explain: "Arduino Uno รุ่นมาตรฐานใช้ไมโครคอนโทรลเลอร์ ATmega328P"
            },
            {
                q: "ขา Digital ของ Arduino ใช้ทำหน้าที่ใด?",
                a: [
                    "รับหรือส่งสัญญาณดิจิทัล",
                    "เก็บประจุไฟฟ้า",
                    "เพิ่มแรงดันไฟฟ้า",
                    "แปลงไฟฟ้ากระแสสลับ"
                ],
                correct: 0,
                explain: "ขา Digital ใช้รับหรือส่งสัญญาณลอจิก HIGH และ LOW"
            },
            {
                q: "ขา GND บนบอร์ด Arduino หมายถึงอะไร?",
                a: [
                    "จุดกราวด์หรือจุดอ้างอิง 0 โวลต์",
                    "ขาจ่ายไฟ 12 โวลต์",
                    "ขาสัญญาณอนาล็อก",
                    "ขาสัญญาณ PWM"
                ],
                correct: 0,
                explain: "GND เป็นจุดอ้างอิงศักย์ไฟฟ้า 0 โวลต์ของวงจร"
            },
            {
                q: "อุปกรณ์ใดใช้แสดงผลด้วยแสงบนวงจร Arduino?",
                a: [
                    "LED",
                    "Resistor",
                    "Capacitor",
                    "Diode"
                ],
                correct: 0,
                explain: "LED เป็นไดโอดเปล่งแสง ใช้แสดงสถานะด้วยแสง"
            },
            {
                q: "โปรแกรม Arduino IDE ใช้ทำอะไร?",
                a: [
                    "เขียนและอัปโหลดโปรแกรมลงบอร์ด",
                    "วัดกระแสไฟฟ้าโดยตรง",
                    "เพิ่มแรงดันไฟฟ้า",
                    "ชาร์จแบตเตอรี่"
                ],
                correct: 0,
                explain: "Arduino IDE ใช้เขียน ตรวจสอบ และอัปโหลดโปรแกรมไปยังบอร์ด Arduino"
            }
        ]
    },
    {
        name: "CIRCUIT MISSION",
        description: "ภารกิจอินพุตและเอาต์พุต",
        questions: [
            {
                q: "อุปกรณ์ใดเป็นอุปกรณ์อินพุต?",
                a: [
                    "Push Button",
                    "LED",
                    "Buzzer",
                    "Motor"
                ],
                correct: 0,
                explain: "Push Button เป็นอุปกรณ์รับคำสั่งจากผู้ใช้งานเข้าสู่ระบบ"
            },
            {
                q: "อุปกรณ์ใดเป็นอุปกรณ์เอาต์พุต?",
                a: [
                    "LED",
                    "Push Button",
                    "LDR",
                    "Temperature Sensor"
                ],
                correct: 0,
                explain: "LED เป็นอุปกรณ์เอาต์พุตที่แสดงผลการทำงานด้วยแสง"
            },
            {
                q: "เซนเซอร์ LDR ใช้ตรวจจับสิ่งใด?",
                a: [
                    "ความเข้มแสง",
                    "อุณหภูมิ",
                    "ความชื้น",
                    "เสียง"
                ],
                correct: 0,
                explain: "LDR เป็นตัวต้านทานไวแสง ค่าความต้านทานเปลี่ยนแปลงตามความเข้มแสง"
            },
            {
                q: "Buzzer ใช้ทำหน้าที่ใด?",
                a: [
                    "สร้างเสียงเตือน",
                    "ตรวจจับแสง",
                    "วัดอุณหภูมิ",
                    "เก็บข้อมูล"
                ],
                correct: 0,
                explain: "Buzzer เป็นอุปกรณ์เอาต์พุตที่ใช้สร้างเสียงแจ้งเตือน"
            },
            {
                q: "หากต้องการให้ Arduino อ่านค่าจากเซนเซอร์ ควรใช้คำสั่งใด?",
                a: [
                    "analogRead()",
                    "digitalWrite()",
                    "delay()",
                    "pinMode()"
                ],
                correct: 0,
                explain: "analogRead() ใช้อ่านค่าสัญญาณแอนะล็อกจากขาอินพุตแอนะล็อก"
            }
        ]
    },
    {
        name: "SMART LIFE",
        description: "การประยุกต์ใช้ในชีวิตประจำวัน",
        questions: [
            {
                q: "ระบบเปิด-ปิดไฟอัตโนมัติตามแสงควรใช้เซนเซอร์ใด?",
                a: [
                    "LDR",
                    "Buzzer",
                    "Motor",
                    "Relay"
                ],
                correct: 0,
                explain: "LDR ใช้ตรวจจับความเข้มแสงเพื่อควบคุมการเปิด-ปิดไฟ"
            },
            {
                q: "ระบบรดน้ำต้นไม้อัตโนมัติควรใช้เซนเซอร์ใด?",
                a: [
                    "Soil Moisture Sensor",
                    "LDR",
                    "Buzzer",
                    "LED"
                ],
                correct: 0,
                explain: "Soil Moisture Sensor ใช้วัดความชื้นในดินเพื่อสั่งงานระบบรดน้ำ"
            },
            {
                q: "ระบบตรวจจับการเคลื่อนไหวมักใช้เซนเซอร์ชนิดใด?",
                a: [
                    "PIR Sensor",
                    "LDR",
                    "Potentiometer",
                    "LED"
                ],
                correct: 0,
                explain: "PIR Sensor ใช้ตรวจจับการเปลี่ยนแปลงรังสีอินฟราเรดจากวัตถุที่เคลื่อนไหว"
            },
            {
                q: "หากต้องการควบคุมหลอดไฟกำลังสูงด้วย Arduino ควรใช้อุปกรณ์ใดช่วย?",
                a: [
                    "Relay Module",
                    "LED",
                    "Resistor",
                    "Push Button"
                ],
                correct: 0,
                explain: "Relay Module ช่วยให้ไมโครคอนโทรลเลอร์ควบคุมโหลดที่ใช้แรงดันหรือกระแสสูงกว่าได้ โดยต้องต่อวงจรอย่างปลอดภัย"
            },
            {
                q: "ข้อใดเป็นประโยชน์ของการใช้ไมโครคอนโทรลเลอร์ในชีวิตประจำวัน?",
                a: [
                    "ช่วยควบคุมและทำงานอัตโนมัติ",
                    "ทำให้ไม่ต้องใช้พลังงานไฟฟ้า",
                    "ทำให้ทุกอุปกรณ์มีขนาดใหญ่ขึ้น",
                    "ใช้แทนแหล่งจ่ายไฟทุกชนิด"
                ],
                correct: 0,
                explain: "ไมโครคอนโทรลเลอร์ช่วยควบคุมอุปกรณ์และระบบต่าง ๆ ให้ทำงานอัตโนมัติได้"
            }
        ]
    }
];
