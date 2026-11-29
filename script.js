// ==========================================
// MICRO QUEST : ผจญภัยโลกไมโครคอนโทรลเลอร์
// TECH LAB ADVENTURE
// ระบบคะแนนรายบุคคล + คะแนนเฉลี่ยรายทีม
// คะแนนข้อละ 1 คะแนน / เวลาข้อละ 15 วินาที
// คะแนนเต็ม 20 คะแนนต่อคน
// ==========================================


// 1. FIREBASE CONFIG

const firebaseConfig = {
    apiKey: "AIzaSyAIYmJp5yzoR27emoJjPLmzwKy1iTrrRVY",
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


// 2. ตัวแปรหลัก

let currentRole = "";
let currentUser = null;

let roomCode = "";
let playerName = "";
let playerTeam = "";

let roomListener = null;
let studentsListener = null;
let timerInterval = null;

let timeLeft = 15;

let currentStage = 0;
let currentQuestion = 0;
let totalScore = 0;

let stageScores = [0, 0, 0, 0];
let stageCorrect = [0, 0, 0, 0];

let answered = false;
let gameStarted = false;

let soundEnabled = true;
let speechEnabled = true;

const TOTAL_STAGES = 4;
const QUESTIONS_PER_STAGE = 5;
const QUESTION_TIME = 15;
const POINTS_PER_QUESTION = 1;
const MAX_SCORE = 20;


// 3. คลังคำถามและบทเรียน

const stages = [

    {
        name: "ด่านที่ 1 : MICRO WORLD",
        description: "ทำความรู้จักกับโลกของไมโครคอนโทรลเลอร์",

        lesson: `
            <h3>ไมโครคอนโทรลเลอร์คืออะไร?</h3>
            <p>
                ไมโครคอนโทรลเลอร์ คือ วงจรรวมขนาดเล็ก
                ที่สามารถประมวลผลและควบคุมการทำงาน
                ของอุปกรณ์อิเล็กทรอนิกส์ได้
            </p>

            <h3>หน้าที่สำคัญ</h3>
            <ul>
                <li>รับข้อมูลจากอุปกรณ์อินพุต</li>
                <li>ประมวลผลตามโปรแกรม</li>
                <li>ส่งสัญญาณควบคุมอุปกรณ์เอาต์พุต</li>
            </ul>

            <p>
                ตัวอย่างการใช้งาน เช่น ระบบเปิด-ปิดไฟอัตโนมัติ
                และระบบควบคุมอุณหภูมิ
            </p>
        `,

        questions: [
            {
                q: "ไมโครคอนโทรลเลอร์มีหน้าที่หลักอย่างไร?",
                a: [
                    "แสดงภาพเท่านั้น",
                    "รับข้อมูล ประมวลผล และควบคุม",
                    "จ่ายไฟฟ้าอย่างเดียว",
                    "เก็บประจุไฟฟ้า"
                ],
                correct: 1,
                explain: "ไมโครคอนโทรลเลอร์ทำหน้าที่รับข้อมูล ประมวลผลตามโปรแกรม และควบคุมอุปกรณ์"
            },
            {
                q: "ข้อใดเป็นตัวอย่างการใช้งานไมโครคอนโทรลเลอร์?",
                a: [
                    "ระบบเปิด-ปิดไฟอัตโนมัติ",
                    "สายไฟธรรมดา",
                    "สวิตช์กลไกทั่วไป",
                    "ปลั๊กไฟธรรมดา"
                ],
                correct: 0,
                explain: "ระบบเปิด-ปิดไฟอัตโนมัติสามารถใช้ไมโครคอนโทรลเลอร์ควบคุมการทำงานได้"
            },
            {
                q: "ส่วนใดทำหน้าที่ประมวลผลคำสั่งในไมโครคอนโทรลเลอร์?",
                a: [
                    "หลอดไฟ",
                    "ตัวต้านทาน",
                    "หน่วยประมวลผล",
                    "สายไฟ"
                ],
                correct: 2,
                explain: "หน่วยประมวลผลทำหน้าที่ประมวลผลคำสั่งตามโปรแกรมที่กำหนด"
            },
            {
                q: "ข้อมูลจากเซนเซอร์จัดเป็นข้อมูลประเภทใด?",
                a: [
                    "ข้อมูลอินพุต",
                    "ข้อมูลเอาต์พุต",
                    "ข้อมูลเสียงเท่านั้น",
                    "ข้อมูลภาพเท่านั้น"
                ],
                correct: 0,
                explain: "เซนเซอร์ทำหน้าที่ตรวจจับและส่งข้อมูลเข้าสู่ไมโครคอนโทรลเลอร์ จึงเป็นอินพุต"
            },
            {
                q: "ข้อใดเป็นอุปกรณ์เอาต์พุต?",
                a: [
                    "เซนเซอร์วัดแสง",
                    "ปุ่มกด",
                    "หลอด LED",
                    "สวิตช์รับคำสั่ง"
                ],
                correct: 2,
                explain: "หลอด LED เป็นอุปกรณ์เอาต์พุตที่รับคำสั่งจากไมโครคอนโทรลเลอร์"
            }
        ]
    },

    {
        name: "ด่านที่ 2 : ARDUINO ZONE",
        description: "สำรวจบอร์ด Arduino และส่วนประกอบต่าง ๆ",

        lesson: `
            <h3>รู้จัก Arduino Uno</h3>
            <p>
                Arduino Uno เป็นบอร์ดไมโครคอนโทรลเลอร์
                ที่นิยมใช้ในการเรียนรู้และสร้างโครงงานควบคุมอุปกรณ์
            </p>

            <h3>ส่วนประกอบที่สำคัญ</h3>
            <ul>
                <li>Digital Pins ใช้รับหรือส่งสัญญาณดิจิทัล</li>
                <li>Analog Pins ใช้รับสัญญาณแอนะล็อก</li>
                <li>USB Port ใช้เชื่อมต่อกับคอมพิวเตอร์</li>
                <li>Power Jack ใช้จ่ายไฟให้บอร์ด</li>
                <li>Reset Button ใช้เริ่มการทำงานใหม่</li>
            </ul>
        `,

        questions: [
            {
                q: "บอร์ดใดเป็นบอร์ดไมโครคอนโทรลเลอร์ที่ใช้ในการเรียนรู้ทั่วไป?",
                a: [
                    "Arduino Uno",
                    "จอภาพ LCD",
                    "ลำโพง",
                    "หม้อแปลง"
                ],
                correct: 0,
                explain: "Arduino Uno เป็นบอร์ดไมโครคอนโทรลเลอร์ที่นิยมใช้ในการเรียนรู้"
            },
            {
                q: "พอร์ต USB ของ Arduino Uno ใช้ทำอะไร?",
                a: [
                    "วัดอุณหภูมิ",
                    "เชื่อมต่อกับคอมพิวเตอร์",
                    "เพิ่มแสงสว่าง",
                    "ขยายเสียง"
                ],
                correct: 1,
                explain: "พอร์ต USB ใช้เชื่อมต่อบอร์ดกับคอมพิวเตอร์เพื่ออัปโหลดโปรแกรมและสื่อสารข้อมูล"
            },
            {
                q: "ขา Digital Pins ใช้สำหรับอะไร?",
                a: [
                    "รับหรือส่งสัญญาณดิจิทัล",
                    "เก็บประจุไฟฟ้า",
                    "เพิ่มแรงดันไฟฟ้า",
                    "แสดงภาพ"
                ],
                correct: 0,
                explain: "ขา Digital ใช้รับหรือส่งสัญญาณดิจิทัล เช่น HIGH และ LOW"
            },
            {
                q: "ปุ่ม Reset บนบอร์ด Arduino ใช้ทำอะไร?",
                a: [
                    "ปิดหน้าจอ",
                    "ลบโปรแกรม",
                    "เริ่มการทำงานใหม่",
                    "เพิ่มแรงดันไฟฟ้า"
                ],
                correct: 2,
                explain: "ปุ่ม Reset ใช้เริ่มการทำงานของโปรแกรมบนบอร์ดใหม่"
            },
            {
                q: "ขา Analog Pins ใช้รับข้อมูลลักษณะใด?",
                a: [
                    "ข้อมูลแอนะล็อก",
                    "ข้อมูลเสียงเท่านั้น",
                    "ข้อมูลตัวอักษรเท่านั้น",
                    "ข้อมูลจากอินเทอร์เน็ตเท่านั้น"
                ],
                correct: 0,
                explain: "ขา Analog ใช้รับสัญญาณแอนะล็อกจากอุปกรณ์ เช่น เซนเซอร์วัดแสง"
            }
        ]
    },

    {
        name: "ด่านที่ 3 : CIRCUIT MISSION",
        description: "ภารกิจทำความเข้าใจอินพุตและเอาต์พุต",

        lesson: `
            <h3>อินพุตและเอาต์พุต</h3>
            <p>
                ระบบไมโครคอนโทรลเลอร์รับข้อมูลจากอินพุต
                แล้วประมวลผลเพื่อสั่งงานเอาต์พุต
            </p>

            <h3>ตัวอย่างอุปกรณ์</h3>
            <ul>
                <li>
                    อินพุต: ปุ่มกด เซนเซอร์วัดแสง
                    เซนเซอร์วัดอุณหภูมิ
                </li>
                <li>
                    เอาต์พุต: หลอด LED มอเตอร์
                    รีเลย์ และจอแสดงผล
                </li>
            </ul>

            <p>
                ตัวอย่าง: เมื่อกดปุ่ม ไมโครคอนโทรลเลอร์
                จะรับข้อมูลและสั่งให้หลอด LED ติดสว่าง
            </p>
        `,

        questions: [
            {
                q: "ปุ่มกดจัดเป็นอุปกรณ์ประเภทใด?",
                a: [
                    "เอาต์พุต",
                    "อินพุต",
                    "แหล่งจ่ายไฟ",
                    "อุปกรณ์ป้องกัน"
                ],
                correct: 1,
                explain: "ปุ่มกดส่งข้อมูลเข้าสู่ไมโครคอนโทรลเลอร์ จึงเป็นอินพุต"
            },
            {
                q: "หลอด LED จัดเป็นอุปกรณ์ประเภทใด?",
                a: [
                    "อินพุต",
                    "เซนเซอร์",
                    "เอาต์พุต",
                    "หน่วยประมวลผล"
                ],
                correct: 2,
                explain: "หลอด LED รับคำสั่งเพื่อแสดงผล จึงเป็นเอาต์พุต"
            },
            {
                q: "เซนเซอร์วัดแสงใช้ทำหน้าที่ใด?",
                a: [
                    "ตรวจจับความเข้มแสง",
                    "สร้างเสียง",
                    "แสดงข้อความ",
                    "ขับเคลื่อนล้อ"
                ],
                correct: 0,
                explain: "เซนเซอร์วัดแสงตรวจจับระดับความเข้มแสงและส่งข้อมูลเข้าสู่ระบบ"
            },
            {
                q: "หากต้องการให้ LED ติดเมื่อกดปุ่ม ควรทำอย่างไร?",
                a: [
                    "ให้ปุ่มรับข้อมูลและสั่ง LED ทำงาน",
                    "ถอดสายไฟทั้งหมด",
                    "ปิดบอร์ด Arduino",
                    "ต่อ LED เข้ากับจอภาพ"
                ],
                correct: 0,
                explain: "ไมโครคอนโทรลเลอร์อ่านสถานะปุ่มกด แล้วสั่งให้ LED ทำงานตามเงื่อนไข"
            },
            {
                q: "ข้อใดเรียงลำดับการทำงานของระบบได้ถูกต้อง?",
                a: [
                    "เอาต์พุต → อินพุต → ประมวลผล",
                    "ประมวลผล → อินพุต → เอาต์พุต",
                    "อินพุต → ประมวลผล → เอาต์พุต",
                    "อินพุต → เอาต์พุต → อินพุต"
                ],
                correct: 2,
                explain: "ระบบรับข้อมูลจากอินพุต จากนั้นประมวลผล และส่งคำสั่งไปยังเอาต์พุต"
            }
        ]
    },

    {
        name: "ด่านที่ 4 : SMART LIFE",
        description: "ประยุกต์ใช้ไมโครคอนโทรลเลอร์ในชีวิตประจำวัน",

        lesson: `
            <h3>ไมโครคอนโทรลเลอร์ในชีวิตประจำวัน</h3>
            <p>
                ไมโครคอนโทรลเลอร์สามารถนำไปประยุกต์ใช้
                กับระบบอัตโนมัติได้หลากหลายรูปแบบ
            </p>

            <ul>
                <li>ระบบไฟเปิด-ปิดอัตโนมัติ</li>
                <li>ระบบรดน้ำต้นไม้อัตโนมัติ</li>
                <li>ระบบตรวจจับอุณหภูมิ</li>
                <li>ระบบแจ้งเตือนเมื่อมีสิ่งผิดปกติ</li>
            </ul>

            <p>
                การออกแบบระบบควรเลือกเซนเซอร์และอุปกรณ์ควบคุม
                ให้เหมาะสมกับงาน
            </p>
        `,

        questions: [
            {
                q: "หากต้องการเปิดไฟเมื่อบริเวณนั้นมืด ควรใช้อุปกรณ์ใดตรวจจับ?",
                a: [
                    "เซนเซอร์วัดแสง",
                    "ลำโพง",
                    "มอเตอร์",
                    "จอ LCD"
                ],
                correct: 0,
                explain: "เซนเซอร์วัดแสงใช้ตรวจจับความเข้มแสงเพื่อให้ระบบสั่งเปิดไฟได้"
            },
            {
                q: "ระบบรดน้ำต้นไม้อัตโนมัติควรใช้เซนเซอร์ใด?",
                a: [
                    "เซนเซอร์เสียง",
                    "เซนเซอร์ความชื้นในดิน",
                    "เซนเซอร์สี",
                    "เซนเซอร์แม่เหล็ก"
                ],
                correct: 1,
                explain: "เซนเซอร์ความชื้นในดินใช้ตรวจสอบความชื้นเพื่อควบคุมการรดน้ำ"
            },
            {
                q: "หากต้องการให้ระบบแจ้งเตือนเมื่อมีคนเดินผ่าน ควรใช้อุปกรณ์ใด?",
                a: [
                    "เซนเซอร์ตรวจจับการเคลื่อนไหว",
                    "ตัวต้านทาน",
                    "หลอด LED อย่างเดียว",
                    "สาย USB"
                ],
                correct: 0,
                explain: "เซนเซอร์ตรวจจับการเคลื่อนไหวสามารถตรวจจับการเคลื่อนที่ของบุคคลได้"
            },
            {
                q: "ข้อใดเป็นประโยชน์ของระบบอัตโนมัติ?",
                a: [
                    "เพิ่มความสะดวกในการทำงาน",
                    "ทำให้ต้องควบคุมด้วยมือทุกครั้ง",
                    "ทำให้ระบบไม่ต้องใช้ไฟฟ้า",
                    "ทำให้ไม่ต้องมีอุปกรณ์"
                ],
                correct: 0,
                explain: "ระบบอัตโนมัติช่วยเพิ่มความสะดวก ลดขั้นตอน และช่วยควบคุมการทำงาน"
            },
            {
                q: "ก่อนสร้างระบบควบคุมอัตโนมัติควรทำสิ่งใด?",
                a: [
                    "เลือกอุปกรณ์แบบสุ่ม",
                    "ต่อวงจรโดยไม่ตรวจสอบ",
                    "กำหนดหน้าที่และเลือกอุปกรณ์ให้เหมาะสม",
                    "จ่ายไฟทันทีโดยไม่ทดสอบ"
                ],
                correct: 2,
                explain: "ควรกำหนดหน้าที่ของระบบและเลือกอุปกรณ์ให้เหมาะสมก่อนประกอบและทดสอบ"
            }
        ]
    }
];


// 4. เปลี่ยนหน้าจอ

function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    const target = document.getElementById(screenId);

    if (target) {
        target.classList.add("active");
    } else {
        console.error("ไม่พบหน้าจอ:", screenId);
    }
}

function showHome() {
    showScreen("homeScreen");
}

function showRoleSelection() {
    showScreen("roleScreen");
}

function showTeacherSetup() {
    currentRole = "teacher";
    showScreen("teacherSetupScreen");
}

function showStudentJoin() {

    currentRole = "student";

    showScreen("studentJoinScreen");

    const roomFromURL =
        new URLSearchParams(window.location.search).get("room");

    const roomInput =
        document.getElementById("studentRoomCode");

    if (roomInput && roomFromURL) {
        roomInput.value = roomFromURL;
        roomInput.readOnly = true;
    }
}


// 5. เข้าสู่ระบบ Firebase

async function ensureLogin() {

    if (auth.currentUser) {
        currentUser = auth.currentUser;
        return currentUser;
    }

    const result = await auth.signInAnonymously();

    currentUser = result.user;

    return currentUser;
}


// 6. สร้างห้อง

async function createRoom() {

    const createButton = document.querySelector(
        '#teacherSetupScreen button[onclick="createRoom()"]'
    );

    try {

        if (createButton) {
            createButton.disabled = true;
            createButton.textContent = "กำลังสร้างห้อง...";
        }

        await ensureLogin();

        const teacherInput =
            document.getElementById("teacherName");

        const teacherName =
            teacherInput?.value.trim() || "ครูผู้ควบคุม";

        let newCode = "";
        let roomExists = true;

        for (let attempt = 0; attempt < 10; attempt++) {

            newCode = String(
                Math.floor(100000 + Math.random() * 900000)
            );

            const snapshot = await database
                .ref("rooms/" + newCode)
                .once("value");

            if (!snapshot.exists()) {
                roomExists = false;
                break;
            }
        }

        if (roomExists) {
            throw new Error(
                "ไม่สามารถสร้างรหัสห้องได้ กรุณาลองอีกครั้ง"
            );
        }

        roomCode = newCode;
        gameStarted = false;

        await database.ref("rooms/" + roomCode).set({

            roomCode: roomCode,
            teacherName: teacherName,
            teacherId: currentUser.uid,
            status: "waiting",

            createdAt:
                firebase.database.ServerValue.TIMESTAMP,

            students: {}
        });

        const roomInfo =
            document.getElementById("teacherRoomInfo");

        const qrContainer =
            document.getElementById("qrContainer");

        if (roomInfo) {
            roomInfo.style.display = "block";
        }

        if (qrContainer) {
            qrContainer.style.display = "block";
        }

        const roomCodeDisplay =
            document.getElementById("roomCodeDisplay");

        if (roomCodeDisplay) {

            roomCodeDisplay.innerHTML = `
                <h2>รหัสห้องเกม</h2>
                <div class="room-code">${roomCode}</div>
            `;
        }

        const roomStatus =
            document.getElementById("roomStatus");

        if (roomStatus) {
            roomStatus.textContent =
                "กำลังรอนักเรียนเข้าร่วม...";
        }

        createQRCode();

        listenToStudents();

        if (createButton) {
            createButton.textContent = "สร้างห้องเกมแล้ว";
        }

    } catch (error) {

        console.error(error);

        alert("สร้างห้องไม่สำเร็จ: " + error.message);

        if (createButton) {
            createButton.disabled = false;
            createButton.textContent = "สร้างห้องเกม";
        }
    }
}


// 7. สร้าง QR Code

function createQRCode() {

    const qrElement =
        document.getElementById("qrCode");

    if (!qrElement) return;

    qrElement.innerHTML = "";

    if (typeof QRCode === "undefined") {

        qrElement.textContent =
            "ไม่สามารถโหลด QR Code ได้";

        return;
    }

    const joinURL =
        "https://9900taaa-droid.github.io/micro-quest/?room=" +
        encodeURIComponent(roomCode);

    new QRCode(qrElement, {
        text: joinURL,
        width: 180,
        height: 180,
        correctLevel: QRCode.CorrectLevel.L
    });
}


// 8. ระบบคำนวณคะแนนทีม

function calculateTeamResults(students) {

    const teamResults = {};

    Object.values(students || {}).forEach(student => {

        const teamName = String(student.team || "ไม่ระบุทีม");

        if (!teamResults[teamName]) {

            teamResults[teamName] = {
                team: teamName,
                members: 0,
                finishedMembers: 0,
                totalScore: 0,
                averageScore: 0,
                players: []
            };
        }

        const team = teamResults[teamName];

        // นับสมาชิกทุกคนในทีม
        team.members++;

        team.players.push(student);

        // รวมคะแนนของสมาชิกทุกคน
        // คนที่ยังเล่นไม่จบจะมีคะแนนตามที่ทำได้ ณ ขณะนั้น
        team.totalScore += Number(student.score || 0);

        if (student.finished === true) {
            team.finishedMembers++;
        }
    });

    Object.values(teamResults).forEach(team => {

        // คะแนนเฉลี่ยหารด้วยจำนวนสมาชิกทั้งหมด
        // เพื่อให้ทีมที่มีสมาชิกต่างกันเปรียบเทียบกันได้
        team.averageScore =
            team.members > 0
                ? team.totalScore / team.members
                : 0;
    });

    return Object.values(teamResults).sort(
        (a, b) => b.averageScore - a.averageScore
    );
}


// 9. แสดงกระดานคะแนนทีมให้ครู

function renderTeacherScoreboard(students) {

    const listElement =
        document.getElementById("teacherStudentList");

    if (!listElement) return;

    const studentEntries =
        Object.entries(students || {});

    if (studentEntries.length === 0) {

        listElement.innerHTML =
            "<p>ยังไม่มีนักเรียนเข้าร่วม</p>";

        return;
    }

    const teamResults =
        calculateTeamResults(students);

    const teamHTML = teamResults.map((team, index) => {

        const rankIcon =
            index === 0 ? "🥇" :
            index === 1 ? "🥈" :
            index === 2 ? "🥉" : "🏅";

        const average =
            team.averageScore.toFixed(2);

        const progress =
            Math.min(
                (team.averageScore / MAX_SCORE) * 100,
                100
            );

        return `
            <div class="team-score-card">

                <div class="team-score-heading">

                    <strong>
                        ${rankIcon} ${escapeHTML(team.team)}
                    </strong>

                    <span>
                        ${average} / 20 คะแนน
                    </span>

                </div>

                <div class="team-score-detail">

                    คะแนนรวม:
                    ${team.totalScore}

                    |

                    สมาชิก:
                    ${team.members} คน

                    |

                    เล่นจบ:
                    ${team.finishedMembers}/${team.members} คน

                </div>

                <div class="team-score-bar">

                    <div
                        class="team-score-progress"
                        style="width:${progress}%"
                    ></div>

                </div>

                <div class="team-member-list">

                    ${team.players.map(student => `
                        <div class="team-member-row">
                            ${escapeHTML(student.name || "ไม่ระบุชื่อ")}
                            <span>
                                ${Number(student.score || 0)}/20
                                ${student.finished ? "✓" : "กำลังเล่น"}
                            </span>
                        </div>
                    `).join("")}

                </div>

            </div>
        `;
    }).join("");

    const studentHTML = studentEntries.map(
        ([uid, student], index) => `

            <div class="student-item">

                <strong>
                    ${index + 1}.
                    ${escapeHTML(student.name || "ไม่ระบุชื่อ")}
                </strong>

                <span>
                    ทีม ${escapeHTML(student.team || "-")}
                </span>

                <span>
                    คะแนน ${Number(student.score || 0)}/20
                </span>

                <span>
                    ${student.finished ? "เสร็จสิ้น" : "กำลังเล่น"}
                </span>

            </div>

        `
    ).join("");

    listElement.innerHTML = `

        <div class="team-scoreboard">

            <h3>🏆 กระดานคะแนนทีม</h3>

            <p>
                คะแนนเฉลี่ยคำนวณจากคะแนนรวมของสมาชิก
                หารด้วยจำนวนสมาชิกทั้งหมดในทีม
            </p>

            ${teamHTML}

        </div>

        <div class="individual-scoreboard">

            <h3>คะแนนรายบุคคล</h3>

            ${studentHTML}

        </div>

    `;
}


// 10. ติดตามนักเรียนและคะแนนทีม

function listenToStudents() {

    if (!roomCode) return;

    const studentRef =
        database.ref("rooms/" + roomCode + "/students");

    if (studentsListener) {
        studentRef.off("value", studentsListener);
    }

    studentsListener = snapshot => {

        const students = snapshot.val() || {};

        renderTeacherScoreboard(students);

        const roomStatusElement =
            document.getElementById("roomStatus");

        if (roomStatusElement) {

            const studentCount =
                Object.keys(students).length;

            const finishedCount =
                Object.values(students).filter(
                    student => student.finished === true
                ).length;

            roomStatusElement.textContent =
                `นักเรียน ${studentCount} คน | เล่นจบแล้ว ${finishedCount} คน`;
        }
    };

    studentRef.on("value", studentsListener);
}


// 11. นักเรียนเข้าร่วมห้อง

async function joinRoom() {

    try {

        await ensureLogin();

        const roomInput =
            document.getElementById("studentRoomCode");

        const nameInput =
            document.getElementById("studentName");

        const teamInput =
            document.getElementById("studentTeam");

        const code = roomInput.value.trim();
        const name = nameInput.value.trim();
        const team = teamInput.value;

        if (!/^\d{6}$/.test(code)) {

            alert("ไม่พบรหัสห้อง กรุณาสแกน QR Code ใหม่");

            return;
        }

        if (!name) {
            alert("กรุณากรอกชื่อ - นามสกุล");
            return;
        }

        if (!team) {
            alert("กรุณาเลือกทีม");
            return;
        }

        const roomSnapshot = await database
            .ref("rooms/" + code)
            .once("value");

        if (!roomSnapshot.exists()) {

            alert("ไม่พบห้องเกมนี้ กรุณาตรวจสอบ QR Code");

            return;
        }

        const roomData = roomSnapshot.val();

        if (roomData.status !== "waiting") {

            alert("ห้องนี้เริ่มเกมไปแล้ว หรือปิดรับนักเรียนแล้ว");

            return;
        }

        roomCode = code;
        playerName = name;
        playerTeam = team;

        await database.ref(
            `rooms/${roomCode}/students/${currentUser.uid}`
        ).set({

            uid: currentUser.uid,
            name: playerName,
            team: playerTeam,

            score: 0,
            stageScores: [0, 0, 0, 0],
            stageCorrect: [0, 0, 0, 0],

            currentStage: 0,
            currentQuestion: 0,

            finished: false,

            joinedAt:
                firebase.database.ServerValue.TIMESTAMP
        });

        const waitingStatus =
            document.getElementById("studentWaitingStatus");

        if (waitingStatus) {

            waitingStatus.textContent =
                `เข้าร่วมห้อง ${roomCode} แล้ว กำลังรอครูเริ่มเกม`;
        }

        showScreen("studentWaitingScreen");

        listenForGameStart();

    } catch (error) {

        console.error(error);

        alert("เข้าร่วมห้องไม่สำเร็จ: " + error.message);
    }
}


// 12. รอครูเริ่มเกม

function listenForGameStart() {

    if (!roomCode) return;

    const statusRef =
        database.ref("rooms/" + roomCode + "/status");

    if (roomListener) {
        statusRef.off("value", roomListener);
    }

    roomListener = snapshot => {

        const status = snapshot.val();

        if (status === "started" && !gameStarted) {

            gameStarted = true;

            resetGame();

            loadLesson();

            showScreen("learningScreen");
        }

        if (status === "finished") {

            const waitingStatus =
                document.getElementById("studentWaitingStatus");

            if (waitingStatus) {
                waitingStatus.textContent =
                    "ครูผู้ควบคุมจบกิจกรรมแล้ว";
            }
        }
    };

    statusRef.on("value", roomListener);
}


// 13. ครูเริ่มเกม

async function startMultiplayerGame() {

    try {

        if (!roomCode) {

            alert("กรุณาสร้างห้องเกมก่อน");

            return;
        }

        const snapshot = await database
            .ref("rooms/" + roomCode)
            .once("value");

        if (!snapshot.exists()) {

            alert("ไม่พบข้อมูลห้องเกม");

            return;
        }

        const roomData = snapshot.val();

        if (roomData.status !== "waiting") {

            alert("ห้องนี้เริ่มเกมไปแล้ว");

            return;
        }

        const students =
            snapshot.child("students").val() || {};

        if (Object.keys(students).length === 0) {

            alert(
                "ยังไม่มีนักเรียนเข้าร่วม กรุณารอให้นักเรียนสแกน QR Code ก่อน"
            );

            return;
        }

        await database.ref("rooms/" + roomCode).update({

            status: "started",

            startedAt:
                firebase.database.ServerValue.TIMESTAMP
        });

        const roomStatus =
            document.getElementById("roomStatus");

        if (roomStatus) {

            roomStatus.textContent =
                "เริ่มเกมแล้ว นักเรียนสามารถเข้าสู่บทเรียนได้";
        }

        alert("เริ่มเกมเรียบร้อยแล้ว");

    } catch (error) {

        console.error(error);

        alert("เริ่มเกมไม่สำเร็จ: " + error.message);
    }
}


// 14. เสียงต้อนรับอัตโนมัติ

function speakWelcome() {

    if (!speechEnabled || !soundEnabled) return;

    if (!("speechSynthesis" in window)) {

        console.log("เบราว์เซอร์นี้ไม่รองรับเสียงพูด");

        return;
    }

    window.speechSynthesis.cancel();

    const welcomeText =
        "สวัสดีค่ะ ยินดีต้อนรับเข้าสู่ ไมโครเควสต์ " +
        "ผจญภัยโลกไมโครคอนโทรลเลอร์ " +
        "ขอให้นักเรียนทุกคนตั้งใจเรียนรู้ " +
        "และสนุกกับการทำภารกิจทั้งสี่ด่านนะคะ";

    const speech =
        new SpeechSynthesisUtterance(welcomeText);

    speech.lang = "th-TH";
    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}


// 15. บทเรียน

function loadLesson() {

    const lessonElement =
        document.getElementById("lessonContent");

    if (!lessonElement) return;

    lessonElement.innerHTML = stages.map(stage => `

        <div class="lesson-section">

            <h3>${stage.name}</h3>

            ${stage.lesson}

        </div>

    `).join("");

    // พูดต้อนรับเมื่อเข้าสู่หน้าบทเรียน
    speakWelcome();
}


// 16. เล่นเสียงบทเรียนจาก MP3

async function playLessonAudio() {

    if (!soundEnabled) {

        alert("กรุณาเปิดเสียงก่อน");

        return;
    }

    const audio =
        document.getElementById("lessonAudio");

    if (!audio) {

        alert("ไม่พบเครื่องเล่นเสียงบทเรียน");

        return;
    }

    try {

        audio.pause();

        audio.currentTime = 0;

        audio.volume = 1;

        await audio.play();

    } catch (error) {

        console.error(
            "ไม่สามารถเล่นเสียงบทเรียนได้:",
            error
        );

        alert(
            "ไม่สามารถเล่นเสียงได้ กรุณาตรวจสอบไฟล์ lesson1.mp3"
        );
    }
}


// 17. หยุดเสียงทั้งหมด

function stopLessonAudio() {

    const audio =
        document.getElementById("lessonAudio");

    if (audio) {

        audio.pause();

        audio.currentTime = 0;
    }

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();
    }
}


// 18. แสดงด่านแบบ Mission Cards

function showStages() {

    const stageList =
        document.getElementById("stageList");

    if (!stageList) return;

    const stageIcons = ["01", "02", "03", "04"];

    const stageLabels = [
        "MICROCONTROLLER BASICS",
        "ARDUINO COMPONENTS",
        "INPUT & OUTPUT",
        "REAL WORLD APPLICATION"
    ];

    stageList.innerHTML = stages.map((stage, index) => `

        <button
            class="stage-button"
            onclick="startStage(${index})"
            type="button"
        >

            <span class="stage-number">
                ${stageIcons[index]}
            </span>

            <span class="stage-label">
                MISSION ${index + 1}
            </span>

            <h3>
                ${stage.name}
            </h3>

            <p>
                ${stage.description}
            </p>

            <span class="stage-label">
                ${stageLabels[index]}
            </span>

        </button>

    `).join("");

    showScreen("stageScreen");
}


// 19. เริ่มด่าน

function startStage(stageIndex) {

    if (
        stageIndex < 0 ||
        stageIndex >= TOTAL_STAGES
    ) {
        return;
    }

    clearInterval(timerInterval);

    currentStage = stageIndex;

    currentQuestion = 0;

    totalScore = stageScores.reduce(
        (sum, score) => sum + score,
        0
    );

    showScreen("quizScreen");

    showQuestion();
}


// 20. แสดงคำถาม

function showQuestion() {

    clearInterval(timerInterval);

    const stage = stages[currentStage];

    const question =
        stage.questions[currentQuestion];

    if (!question) return;

    answered = false;

    timeLeft = QUESTION_TIME;

    const stageName =
        document.getElementById("stageName");

    const questionNumber =
        document.getElementById("questionNumber");

    const score =
        document.getElementById("score");

    const questionText =
        document.getElementById("questionText");

    const feedback =
        document.getElementById("feedback");

    const answerList =
        document.getElementById("answerList");

    if (stageName) {
        stageName.textContent = stage.name;
    }

    if (questionNumber) {

        questionNumber.textContent =
            `${currentQuestion + 1}/${QUESTIONS_PER_STAGE}`;
    }

    if (score) {
        score.textContent = totalScore;
    }

    if (questionText) {
        questionText.textContent = question.q;
    }

    if (feedback) {
        feedback.innerHTML = "";
    }

    if (!answerList) return;

    answerList.innerHTML = "";

    question.a.forEach((answer, index) => {

        const button =
            document.createElement("button");

        button.className = "answer-button";

        button.type = "button";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${answer}`;

        button.onclick = () => checkAnswer(index);

        answerList.appendChild(button);
    });

    updateTimerDisplay();

    startTimer();
}


// 21. จับเวลา 15 วินาที

function startTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            if (!answered) {
                checkAnswer(-1);
            }
        }

    }, 1000);
}


// 22. แสดงเวลาและแถบเวลา

function updateTimerDisplay() {

    const timerElement =
        document.getElementById("timer");

    const timerBar =
        document.getElementById("timerBar");

    if (timerElement) {

        timerElement.textContent = timeLeft;

        timerElement.style.color =
            timeLeft <= 5
                ? "#ef4444"
                : "#38bdf8";
    }

    if (timerBar) {

        const percentage =
            Math.max(
                0,
                (timeLeft / QUESTION_TIME) * 100
            );

        timerBar.style.width =
            `${percentage}%`;

        if (timeLeft <= 5) {

            timerBar.style.background = "#ef4444";

        } else if (timeLeft <= 8) {

            timerBar.style.background = "#facc15";

        } else {

            timerBar.style.background =
                "linear-gradient(90deg, #22c55e, #38bdf8)";
        }
    }
}


// 23. ตรวจคำตอบและคิดคะแนน

function checkAnswer(selectedIndex) {

    if (answered) return;

    answered = true;

    clearInterval(timerInterval);

    const question =
        stages[currentStage].questions[currentQuestion];

    const buttons =
        document.querySelectorAll("#answerList button");

    const feedback =
        document.getElementById("feedback");

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === question.correct) {

            button.classList.add("correct");

        } else if (index === selectedIndex) {

            button.classList.add("incorrect");
        }
    });

    if (selectedIndex === question.correct) {

        totalScore += POINTS_PER_QUESTION;

        stageScores[currentStage] +=
            POINTS_PER_QUESTION;

        stageCorrect[currentStage]++;

        totalScore = Math.min(totalScore, MAX_SCORE);

        stageScores[currentStage] = Math.min(
            stageScores[currentStage],
            QUESTIONS_PER_STAGE
        );

        if (feedback) {

            feedback.innerHTML = `

                <div class="feedback-correct">

                    <h3>ถูกต้อง! เก่งมาก</h3>

                    <p>ได้รับ 1 คะแนน</p>

                    <p>${question.explain}</p>

                </div>

            `;
        }

        playTone("correct");

    } else {

        if (feedback) {

            feedback.innerHTML = `

                <div class="feedback-incorrect">

                    <h3>
                        ${selectedIndex === -1
                            ? "หมดเวลา!"
                            : "ยังไม่ถูกต้อง"}
                    </h3>

                    <p>
                        คำตอบที่ถูกต้องคือ
                        ${question.a[question.correct]}
                    </p>

                    <p>
                        ${question.explain}
                    </p>

                </div>

            `;
        }

        playTone("wrong");
    }

    const scoreElement =
        document.getElementById("score");

    if (scoreElement) {
        scoreElement.textContent = totalScore;
    }

    saveStudentProgress();

    if (feedback) {

        const nextButton =
            document.createElement("button");

        nextButton.className = "primary-button";

        nextButton.type = "button";

        nextButton.textContent =
            currentQuestion === QUESTIONS_PER_STAGE - 1
                ? "ดูผลคะแนนด่าน"
                : "ข้อต่อไป";

        nextButton.style.marginTop = "18px";

        nextButton.onclick = nextQuestion;

        feedback.appendChild(nextButton);
    }
}


// 24. ไปข้อถัดไป

function nextQuestion() {

    currentQuestion++;

    if (currentQuestion < QUESTIONS_PER_STAGE) {

        showQuestion();

    } else {

        showStageResult();
    }
}


// 25. สรุปผลแต่ละด่าน

function showStageResult() {

    clearInterval(timerInterval);

    const correct =
        stageCorrect[currentStage];

    const score =
        stageScores[currentStage];

    const stageResult =
        document.getElementById("stageResult");

    if (!stageResult) return;

    stageResult.innerHTML = `

        <div class="result-hero">

            <div class="result-emblem">
                ${correct >= 4 ? "★" : "✓"}
            </div>

            <h3>
                ${stages[currentStage].name}
            </h3>

            <p>
                ตอบถูก ${correct} จาก ${QUESTIONS_PER_STAGE} ข้อ
            </p>

            <div class="final-score-card">

                <div class="final-score">
                    ${score} / 5
                </div>

                <p>
                    คะแนนที่ได้รับในด่านนี้
                </p>

            </div>

            <p>
                ${
                    correct >= 4
                        ? "ยอดเยี่ยม! คุณผ่านภารกิจได้อย่างดี"
                        : correct >= 2
                            ? "ทำได้ดี! ลองทบทวนอีกนิดนะ"
                            : "ลองทบทวนบทเรียน แล้วพัฒนาคะแนนในด่านต่อไป"
                }
            </p>

            <button
                class="primary-button"
                type="button"
                onclick="continueAfterStage()"
            >
                ${
                    currentStage === TOTAL_STAGES - 1
                        ? "ดูผลคะแนนรวม"
                        : "ไปด่านถัดไป"
                }
            </button>

        </div>

    `;

    showScreen("stageResultScreen");

    saveStudentProgress();
}


// 26. ไปด่านถัดไป

function continueAfterStage() {

    if (currentStage < TOTAL_STAGES - 1) {

        startStage(currentStage + 1);

    } else {

        showFinalResult();
    }
}


// 27. สรุปคะแนนรวม

function showFinalResult() {

    clearInterval(timerInterval);

    totalScore = stageScores.reduce(
        (sum, score) => sum + score,
        0
    );

    totalScore = Math.min(totalScore, MAX_SCORE);

    const finalScore =
        document.getElementById("finalScore");

    const resultMessage =
        document.getElementById("resultMessage");

    const stageScoresElement =
        document.getElementById("stageScores");

    if (finalScore) {

        finalScore.textContent =
            `${totalScore} / ${MAX_SCORE} คะแนน`;
    }

    if (resultMessage) {

        resultMessage.textContent =

            totalScore >= 16
                ? "ยอดเยี่ยม! คุณเป็นนักผจญภัยไมโครคอนโทรลเลอร์ตัวจริง"

                : totalScore >= 11
                    ? "ทำได้ดีมาก! คุณมีความเข้าใจพื้นฐานแล้ว"

                    : totalScore >= 6
                        ? "ผ่านภารกิจแล้ว อย่าลืมทบทวนบทเรียนเพิ่มเติม"

                        : "ขอบคุณที่ร่วมผจญภัย ลองฝึกฝนและกลับมาใหม่อีกครั้ง";
    }

    if (stageScoresElement) {

        stageScoresElement.innerHTML =
            stages.map((stage, index) => `

                <div class="stage-score-item">

                    <strong>
                        ${stage.name}
                    </strong>

                    <p>
                        คะแนน ${stageScores[index]} / 5
                        |
                        ตอบถูก ${stageCorrect[index]}/${QUESTIONS_PER_STAGE} ข้อ
                    </p>

                </div>

            `).join("");
    }

    showScreen("resultScreen");

    saveStudentProgress(true);

    if (
        roomCode &&
        currentUser &&
        currentRole === "student"
    ) {

        database.ref(
            `rooms/${roomCode}/students/${currentUser.uid}`
        ).update({

            finished: true,

            finishedAt:
                firebase.database.ServerValue.TIMESTAMP
        }).catch(error => {
            console.error("บันทึกสถานะจบเกมไม่สำเร็จ:", error);
        });
    }
}


// 28. บันทึกคะแนนนักเรียน

function saveStudentProgress(finished = false) {

    if (
        currentRole !== "student" ||
        !roomCode ||
        !currentUser
    ) {
        return;
    }

    database.ref(
        `rooms/${roomCode}/students/${currentUser.uid}`
    ).update({

        score: totalScore,

        stageScores: stageScores,

        stageCorrect: stageCorrect,

        currentStage: currentStage,

        currentQuestion: currentQuestion,

        finished: finished

    }).catch(error => {

        console.error(
            "ไม่สามารถบันทึกคะแนนได้:",
            error
        );
    });
}


// 29. รีเซ็ตเกม

function resetGame() {

    clearInterval(timerInterval);

    stopLessonAudio();

    totalScore = 0;

    currentStage = 0;

    currentQuestion = 0;

    stageScores = [0, 0, 0, 0];

    stageCorrect = [0, 0, 0, 0];

    timeLeft = QUESTION_TIME;

    answered = false;
}


// 30. เล่นอีกครั้ง

function restartGame() {

    resetGame();

    if (
        currentRole === "student" &&
        roomCode &&
        currentUser
    ) {

        database.ref(
            `rooms/${roomCode}/students/${currentUser.uid}`
        ).update({

            score: 0,

            stageScores: [0, 0, 0, 0],

            stageCorrect: [0, 0, 0, 0],

            currentStage: 0,

            currentQuestion: 0,

            finished: false
        });
    }

    loadLesson();

    showScreen("learningScreen");
}


// 31. เสียงเอฟเฟกต์ตอบถูกและตอบผิด

let audioContext = null;

function playTone(type) {

    if (!soundEnabled) return;

    try {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {

            audioContext =
                new AudioContextClass();
        }

        if (audioContext.state === "suspended") {

            audioContext.resume();
        }

        const notes =
            type === "correct"
                ? [523.25, 659.25, 783.99]
                : [220, 196];

        let startTime =
            audioContext.currentTime;

        notes.forEach((frequency, index) => {

            const oscillator =
                audioContext.createOscillator();

            const gain =
                audioContext.createGain();

            oscillator.type = "sine";

            oscillator.frequency.value =
                frequency;

            gain.gain.setValueAtTime(
                0.0001,
                startTime
            );

            gain.gain.linearRampToValueAtTime(
                0.12,
                startTime + 0.03
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                startTime + 0.22
            );

            oscillator.connect(gain);

            gain.connect(audioContext.destination);

            oscillator.start(startTime);

            oscillator.stop(startTime + 0.23);

            startTime +=
                type === "correct"
                    ? 0.13
                    : 0.2;
        });

    } catch (error) {

        console.warn(
            "ไม่สามารถเล่นเสียงประกอบได้",
            error
        );
    }
}


// 32. เปิด-ปิดเสียง

function toggleSound() {

    soundEnabled = !soundEnabled;

    if (!soundEnabled) {

        stopLessonAudio();
    }

    alert(
        soundEnabled
            ? "เปิดเสียงแล้ว"
            : "ปิดเสียงแล้ว"
    );
}


// 33. กลับหน้าหลัก

function backToHome() {

    clearInterval(timerInterval);

    stopLessonAudio();

    showHome();
}


// 34. ป้องกัน HTML แปลกปลอม

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);
}


// 35. เตรียมเกมเมื่อเปิดเว็บไซต์

window.addEventListener("load", () => {

    const roomFromURL =
        new URLSearchParams(window.location.search).get("room");

    if (roomFromURL) {

        const roomInput =
            document.getElementById("studentRoomCode");

        if (roomInput) {

            roomInput.value = roomFromURL;

            roomInput.readOnly = true;
        }

        currentRole = "student";

        showStudentJoin();

    } else {

        showHome();
    }

    database.ref(".info/connected").on("value", snapshot => {

        if (snapshot.val() === true) {

            console.log("เชื่อมต่อ Firebase สำเร็จ");

        } else {

            console.log("กำลังเชื่อมต่อ Firebase...");
        }
    });

    console.log("MICRO QUEST พร้อมใช้งาน");

    console.log("คะแนนเต็ม:", MAX_SCORE);

    console.log(
        "เวลาต่อข้อ:",
        QUESTION_TIME,
        "วินาที"
    );
});
