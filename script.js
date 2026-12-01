
// =====================================================
// MICRO QUEST : ผจญภัยโลกไมโครคอนโทรลเลอร์
// 4 ด่าน | 20 คำถาม | ข้อละ 1 คะแนน | 15 วินาที
// =====================================================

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

const QUESTION_TIME = 15;
const TOTAL_STAGES = 4;
const QUESTIONS_PER_STAGE = 5;
const MAX_SCORE = 20;
const MAX_TEAM_MEMBERS = 5;

// 2. เริ่มต้น Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const database = firebase.database();

let currentUser = null;
let currentRole = "";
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
let answered = false;
let playerFinished = false;
let studentsListener = null;
let gameStatusListener = null;
let firebaseReady = false;

// 3. บทเรียนและคำถาม
const stages = [
    {
        name: "ด่านที่ 1 : MICRO WORLD",
        description: "ทำความรู้จักกับโลกของไมโครคอนโทรลเลอร์",
        lesson: `
            <h3>ไมโครคอนโทรลเลอร์คืออะไร?</h3>
            <p>ไมโครคอนโทรลเลอร์ คือ วงจรรวมขนาดเล็กที่สามารถประมวลผลและควบคุมการทำงานของอุปกรณ์อิเล็กทรอนิกส์ได้</p>
            <h3>หน้าที่สำคัญ</h3>
            <ul>
                <li>รับข้อมูลจากอุปกรณ์อินพุต</li>
                <li>ประมวลผลตามโปรแกรม</li>
                <li>ส่งสัญญาณควบคุมอุปกรณ์เอาต์พุต</li>
            </ul>
            <p>ตัวอย่างการใช้งาน เช่น ระบบเปิด-ปิดไฟอัตโนมัติ และระบบควบคุมอุณหภูมิ</p>
        `,
        questions: [
            {
                q: "ไมโครคอนโทรลเลอร์มีหน้าที่หลักอย่างไร?",
                a: ["แสดงภาพเท่านั้น", "รับข้อมูล ประมวลผล และควบคุม", "จ่ายไฟฟ้าอย่างเดียว", "เก็บประจุไฟฟ้า"],
                correct: 1,
                explain: "ไมโครคอนโทรลเลอร์รับข้อมูล ประมวลผลตามโปรแกรม และควบคุมอุปกรณ์"
            },
            {
                q: "ข้อใดเป็นตัวอย่างการใช้งานไมโครคอนโทรลเลอร์?",
                a: ["ระบบเปิด-ปิดไฟอัตโนมัติ", "สายไฟธรรมดา", "สวิตช์กลไกทั่วไป", "ปลั๊กไฟธรรมดา"],
                correct: 0,
                explain: "ระบบเปิด-ปิดไฟอัตโนมัติสามารถใช้ไมโครคอนโทรลเลอร์ควบคุมได้"
            },
            {
                q: "ส่วนใดทำหน้าที่ประมวลผลคำสั่งในไมโครคอนโทรลเลอร์?",
                a: ["หลอดไฟ", "ตัวต้านทาน", "หน่วยประมวลผล", "สายไฟ"],
                correct: 2,
                explain: "หน่วยประมวลผลทำหน้าที่ประมวลผลคำสั่งตามโปรแกรม"
            },
            {
                q: "ข้อมูลจากเซนเซอร์จัดเป็นข้อมูลประเภทใด?",
                a: ["ข้อมูลอินพุต", "ข้อมูลเอาต์พุต", "ข้อมูลเสียงเท่านั้น", "ข้อมูลภาพเท่านั้น"],
                correct: 0,
                explain: "เซนเซอร์ส่งข้อมูลเข้าสู่ไมโครคอนโทรลเลอร์ จึงเป็นอินพุต"
            },
            {
                q: "ข้อใดเป็นอุปกรณ์เอาต์พุต?",
                a: ["เซนเซอร์วัดแสง", "ปุ่มกด", "หลอด LED", "สวิตช์รับคำสั่ง"],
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
            <p>Arduino Uno เป็นบอร์ดไมโครคอนโทรลเลอร์ที่นิยมใช้ในการเรียนรู้และสร้างโครงงานควบคุมอุปกรณ์</p>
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
                a: ["Arduino Uno", "จอภาพ LCD", "ลำโพง", "หม้อแปลง"],
                correct: 0,
                explain: "Arduino Uno เป็นบอร์ดไมโครคอนโทรลเลอร์ที่นิยมใช้ในการเรียนรู้"
            },
            {
                q: "พอร์ต USB ของ Arduino Uno ใช้ทำอะไร?",
                a: ["วัดอุณหภูมิ", "เชื่อมต่อกับคอมพิวเตอร์", "เพิ่มแสงสว่าง", "ขยายเสียง"],
                correct: 1,
                explain: "พอร์ต USB ใช้เชื่อมต่อบอร์ดกับคอมพิวเตอร์เพื่ออัปโหลดโปรแกรม"
            },
            {
                q: "ขา Digital Pins ใช้สำหรับอะไร?",
                a: ["รับหรือส่งสัญญาณดิจิทัล", "เก็บประจุไฟฟ้า", "เพิ่มแรงดันไฟฟ้า", "แสดงภาพ"],
                correct: 0,
                explain: "ขา Digital ใช้รับหรือส่งสัญญาณดิจิทัล เช่น HIGH และ LOW"
            },
            {
                q: "ปุ่ม Reset บนบอร์ด Arduino ใช้ทำอะไร?",
                a: ["ปิดหน้าจอ", "ลบโปรแกรม", "เริ่มการทำงานใหม่", "เพิ่มแรงดันไฟฟ้า"],
                correct: 2,
                explain: "ปุ่ม Reset ใช้เริ่มการทำงานของโปรแกรมบนบอร์ดใหม่"
            },
            {
                q: "ขา Analog Pins ใช้รับข้อมูลลักษณะใด?",
                a: ["ข้อมูลแอนะล็อก", "ข้อมูลเสียงเท่านั้น", "ข้อมูลตัวอักษรเท่านั้น", "ข้อมูลอินเทอร์เน็ตเท่านั้น"],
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
            <p>ระบบไมโครคอนโทรลเลอร์รับข้อมูลจากอินพุต แล้วประมวลผลเพื่อสั่งงานเอาต์พุต</p>
            <h3>ตัวอย่างอุปกรณ์</h3>
            <ul>
                <li>อินพุต: ปุ่มกด เซนเซอร์วัดแสง เซนเซอร์วัดอุณหภูมิ</li>
                <li>เอาต์พุต: หลอด LED มอเตอร์ รีเลย์ และจอแสดงผล</li>
            </ul>
            <p>ตัวอย่าง: เมื่อกดปุ่ม ไมโครคอนโทรลเลอร์จะรับข้อมูลและสั่งให้หลอด LED ติดสว่าง</p>
        `,
        questions: [
            {
                q: "ปุ่มกดจัดเป็นอุปกรณ์ประเภทใด?",
                a: ["เอาต์พุต", "อินพุต", "แหล่งจ่ายไฟ", "อุปกรณ์ป้องกัน"],
                correct: 1,
                explain: "ปุ่มกดส่งข้อมูลเข้าสู่ไมโครคอนโทรลเลอร์ จึงเป็นอินพุต"
            },
            {
                q: "หลอด LED จัดเป็นอุปกรณ์ประเภทใด?",
                a: ["อินพุต", "เซนเซอร์", "เอาต์พุต", "หน่วยประมวลผล"],
                correct: 2,
                explain: "หลอด LED รับคำสั่งเพื่อแสดงผล จึงเป็นเอาต์พุต"
            },
            {
                q: "เซนเซอร์วัดแสงใช้ทำหน้าที่ใด?",
                a: ["ตรวจจับความเข้มแสง", "สร้างเสียง", "แสดงข้อความ", "ขับเคลื่อนล้อ"],
                correct: 0,
                explain: "เซนเซอร์วัดแสงตรวจจับระดับความเข้มแสงและส่งข้อมูลเข้าสู่ระบบ"
            },
            {
                q: "หากต้องการให้ LED ติดเมื่อกดปุ่ม ควรทำอย่างไร?",
                a: ["ให้ปุ่มรับข้อมูลและสั่ง LED ทำงาน", "ถอดสายไฟทั้งหมด", "ปิดบอร์ด Arduino", "ต่อ LED เข้ากับจอภาพ"],
                correct: 0,
                explain: "ไมโครคอนโทรลเลอร์อ่านสถานะปุ่มกด แล้วสั่งให้ LED ทำงานตามเงื่อนไข"
            },
            {
                q: "ข้อใดเรียงลำดับการทำงานของระบบได้ถูกต้อง?",
                a: ["เอาต์พุต → อินพุต → ประมวลผล", "ประมวลผล → อินพุต → เอาต์พุต", "อินพุต → ประมวลผล → เอาต์พุต", "อินพุต → เอาต์พุต → อินพุต"],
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
            <p>ไมโครคอนโทรลเลอร์สามารถนำไปใช้ควบคุมอุปกรณ์อัตโนมัติในบ้านและงานอุตสาหกรรม</p>
            <h3>ตัวอย่างการประยุกต์ใช้</h3>
            <ul>
                <li>ระบบเปิด-ปิดไฟอัตโนมัติ</li>
                <li>ระบบรดน้ำต้นไม้อัตโนมัติ</li>
                <li>ระบบควบคุมอุณหภูมิ</li>
                <li>ระบบบ้านอัจฉริยะ</li>
            </ul>
        `,
        questions: [
            {
                q: "ระบบเปิดไฟอัตโนมัติเมื่อมืดควรใช้อุปกรณ์ใดตรวจจับแสง?",
                a: ["มอเตอร์", "LDR", "ลำโพง", "รีเลย์"],
                correct: 1,
                explain: "LDR เป็นตัวต้านทานไวแสง ใช้ตรวจจับความเข้มแสง"
            },
            {
                q: "ระบบรดน้ำต้นไม้อัตโนมัติควรใช้เซนเซอร์ใด?",
                a: ["เซนเซอร์เสียง", "เซนเซอร์แสง", "เซนเซอร์ความชื้นในดิน", "เซนเซอร์สี"],
                correct: 2,
                explain: "เซนเซอร์ความชื้นในดินใช้ตรวจสอบความชื้นเพื่อควบคุมการรดน้ำ"
            },
            {
                q: "อุปกรณ์ใดเหมาะสำหรับสั่งเปิด-ปิดโหลดไฟฟ้าด้วยสัญญาณควบคุม?",
                a: ["LDR", "ตัวต้านทาน", "LED", "รีเลย์"],
                correct: 3,
                explain: "รีเลย์ใช้เป็นสวิตช์ควบคุมการเปิด-ปิดวงจรไฟฟ้า"
            },
            {
                q: "ระบบบ้านอัจฉริยะมีประโยชน์อย่างไร?",
                a: ["ช่วยควบคุมอุปกรณ์ให้ทำงานอัตโนมัติ", "ทำให้ใช้ไฟฟ้าได้ไม่จำกัด", "ทำให้อุปกรณ์ไม่ต้องใช้พลังงาน", "ทำให้ไม่ต้องบำรุงรักษา"],
                correct: 0,
                explain: "ระบบบ้านอัจฉริยะช่วยควบคุมและสั่งงานอุปกรณ์ต่าง ๆ ได้สะดวกขึ้น"
            },
            {
                q: "ก่อนต่อวงจรไมโครคอนโทรลเลอร์ควรทำสิ่งใด?",
                a: ["ต่อสายโดยไม่ตรวจสอบ", "ตรวจสอบการต่อวงจรและแรงดันไฟฟ้า", "จ่ายไฟทันทีทุกครั้ง", "ถอดอุปกรณ์ป้องกันออก"],
                correct: 1,
                explain: "ควรตรวจสอบการต่อวงจรและแรงดันไฟฟ้าก่อนจ่ายไฟเพื่อความปลอดภัย"
            }
        ]
    }
];

// 4. แสดงหน้าจอ
function showScreen(id) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
        screen.style.display = "none";
    });

    const target = document.getElementById(id);

    if (target) {
        target.classList.add("active");
        target.style.display = "block";
    } else {
        console.error("ไม่พบหน้าจอ:", id);
    }
}

function showHome() {
    clearInterval(timerInterval);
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
}

// 5. ตรวจสอบสถานะ Firebase
function requireFirebase() {
    if (!firebaseReady || !currentUser) {
        alert("ระบบกำลังเชื่อมต่อ กรุณารอสักครู่แล้วลองใหม่");
        return false;
    }
    return true;
}

// 6. สร้างห้องเกม
async function createRoom() {
    if (!requireFirebase()) return;

    const teacherNameInput = document.getElementById("teacherName");
    const teacherName = teacherNameInput ? teacherNameInput.value.trim() : "";

    if (!teacherName) {
        alert("กรุณากรอกชื่อครูผู้ควบคุม");
        return;
    }

    roomCode = String(Math.floor(100000 + Math.random() * 900000));

    const roomData = {
        roomCode,
        teacherId: currentUser.uid,
        teacherName,
        status: "waiting",
        createdAt: firebase.database.ServerValue.TIMESTAMP,
        students: {}
    };

    try {
        await database.ref("rooms/" + roomCode).set(roomData);

        document.getElementById("teacherRoomInfo").style.display = "block";
        document.getElementById("roomCodeDisplay").textContent = "รหัสห้อง: " + roomCode;
        document.getElementById("qrContainer").style.display = "block";

        const qrElement = document.getElementById("qrCode");
        qrElement.innerHTML = "";

        if (typeof QRCode !== "undefined") {
            const joinURL = window.location.origin +
                window.location.pathname + "?room=" + roomCode;

            new QRCode(qrElement, {
                text: joinURL,
                width: 180,
                height: 180
            });
        }

        listenToStudents();
        alert("สร้างห้องเกมสำเร็จแล้ว");
    } catch (error) {
        console.error("Create room error:", error);
        alert("สร้างห้องเกมไม่สำเร็จ: " + error.message);
    }
}

// 7. ฟังรายชื่อนักเรียน
function listenToStudents() {
    const studentsRef = database.ref("rooms/" + roomCode + "/students");

    if (studentsListener) {
        studentsRef.off("value", studentsListener);
    }

    studentsListener = snapshot => {
        const students = snapshot.val() || {};
        const list = document.getElementById("teacherStudentList");

        if (!list) return;

        const entries = Object.values(students);

        if (entries.length === 0) {
            list.innerHTML = "<p>ยังไม่มีนักเรียนเข้าร่วม</p>";
            return;
        }

        list.innerHTML = entries.map(student => `
            <div class="player-item">
                <span>${escapeHTML(student.name)}</span>
                <span>ทีม ${escapeHTML(student.team)}</span>
            </div>
        `).join("");
    };

    studentsRef.on("value", studentsListener);
}

// 8. ครูเริ่มเกม
async function startMultiplayerGame() {
    if (currentRole === "teacher") {
        if (!requireFirebase()) return;

        if (!roomCode) {
            alert("กรุณาสร้างห้องเกมก่อน");
            return;
        }

        try {
            await database.ref("rooms/" + roomCode).update({
                status: "playing",
                startedAt: firebase.database.ServerValue.TIMESTAMP
            });

            alert("เริ่มกิจกรรมแล้ว นักเรียนสามารถเริ่มเล่นได้");
        } catch (error) {
            console.error("Start game error:", error);
            alert("ไม่สามารถเริ่มกิจกรรมได้: " + error.message);
        }

        return;
    }

    loadLesson();
    showScreen("learningScreen");
}

// 9. นักเรียนเข้าร่วมห้อง
async function joinRoom() {
    if (!requireFirebase()) return;

    const code = document.getElementById("studentRoomCode").value.trim();
    const name = document.getElementById("studentName").value.trim();
    const team = document.getElementById("studentTeam").value;

    if (!/^\d{6}$/.test(code)) {
        alert("กรุณากรอกรหัสห้อง 6 หลัก");
        return;
    }

    if (!name || !team) {
        alert("กรุณากรอกชื่อและเลือกทีม");
        return;
    }

    try {
        const roomRef = database.ref("rooms/" + code);
        const snapshot = await roomRef.once("value");

        if (!snapshot.exists()) {
            alert("ไม่พบห้องเกม กรุณาตรวจสอบรหัสห้อง");
            return;
        }

        const room = snapshot.val();

        if (room.status !== "waiting") {
            alert("ห้องนี้เริ่มเกมแล้ว ไม่สามารถเข้าร่วมได้");
            return;
        }

        roomCode = code;
        playerName = name;
        playerTeam = team;

        const studentsRef = roomRef.child("students");
        const studentsSnapshot = await studentsRef.once("value");
        const students = studentsSnapshot.val() || {};

        const teamMembers = Object.values(students).filter(
            student => String(student.team) === String(team)
        );

        if (teamMembers.length >= MAX_TEAM_MEMBERS) {
            alert("ทีมนี้มีสมาชิกครบ 5 คนแล้ว");
            return;
        }

        const oldData = students[currentUser.uid];

        if (oldData && oldData.finished) {
            alert("คุณเล่นห้องนี้ครบแล้ว ไม่สามารถเล่นซ้ำได้");
            return;
        }

        await studentsRef.child(currentUser.uid).update({
            name: playerName,
            team: playerTeam,
            score: 0,
            stageScores: [0, 0, 0, 0],
            stageCorrect: [0, 0, 0, 0],
            finished: false,
            joinedAt: firebase.database.ServerValue.TIMESTAMP
        });

        showScreen("studentWaitingScreen");
        listenForGameStart();
    } catch (error) {
        console.error("Join room error:", error);
        alert("เข้าร่วมห้องไม่สำเร็จ: " + error.message);
    }
}

// 10. รอครูเริ่มเกม
function listenForGameStart() {
    const statusRef = database.ref("rooms/" + roomCode + "/status");

    if (gameStatusListener) {
        statusRef.off("value", gameStatusListener);
    }

    gameStatusListener = snapshot => {
        if (snapshot.val() === "playing") {
            statusRef.off("value", gameStatusListener);
            gameStatusListener = null;
            loadLesson();
            showScreen("learningScreen");
        }
    };

    statusRef.on("value", gameStatusListener);
}

// 11. โหลดบทเรียน
function loadLesson() {
    const lessonContent = document.getElementById("lessonContent");
    if (!lessonContent) return;

    lessonContent.innerHTML = stages.map((stage, index) => `
        <div class="content-card lesson-card">
            <div class="card-heading">
                <span class="section-number">0${index + 1}</span>
                <div>
                    <h3>${escapeHTML(stage.name)}</h3>
                    <p>${escapeHTML(stage.description)}</p>
                </div>
            </div>
            <div class="lesson-text">${stage.lesson}</div>
        </div>
    `).join("");
}

// 12. เสียงบทเรียน
function playLessonAudio() {
    const audio = document.getElementById("lessonAudio");

    if (audio) {
        audio.play().catch(error => {
            console.error("Audio error:", error);
            alert("ไม่สามารถเล่นเสียงได้ กรุณาตรวจสอบไฟล์ lesson1.mp3");
        });
    }
}

function stopLessonAudio() {
    const audio = document.getElementById("lessonAudio");

    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }
}

// 13. แสดงรายการด่าน
function showStages() {
    const stageList = document.getElementById("stageList");
    if (!stageList) return;

    stageList.innerHTML = stages.map((stage, index) => `
        <button class="stage-card" type="button" onclick="startStage(${index})">
            <span class="stage-number">MISSION 0${index + 1}</span>
            <strong>${escapeHTML(stage.name)}</strong>
            <span>${escapeHTML(stage.description)}</span>
        </button>
    `).join("");

    showScreen("stageScreen");
}

// 14. เริ่มด่าน
function startStage(stageIndex) {
    if (stageIndex < 0 || stageIndex >= TOTAL_STAGES) return;

    currentStage = stageIndex;
    currentQuestion = 0;
    startQuestion();
}

// 15. เริ่มคำถาม
function startQuestion() {
    clearInterval(timerInterval);

    answered = false;
    timeLeft = QUESTION_TIME;

    const stage = stages[currentStage];
    const question = stage.questions[currentQuestion];

    const stageName = document.getElementById("stageName");
    const questionNumber = document.getElementById("questionNumber");
    const questionText = document.getElementById("questionText");
    const answerList = document.getElementById("answerList");
    const scoreElement = document.getElementById("score");
    const feedback = document.getElementById("feedback");

    if (stageName) stageName.textContent = stage.name;
    if (questionNumber) {
        questionNumber.textContent =
            `${currentQuestion + 1}/${QUESTIONS_PER_STAGE}`;
    }
    if (questionText) questionText.textContent = question.q;
    if (scoreElement) scoreElement.textContent = totalScore;

    if (feedback) {
        feedback.innerHTML = "";
        feedback.style.display = "none";
    }

    if (answerList) {
        answerList.innerHTML = "";

        question.a.forEach((answer, index) => {
            const button = document.createElement("button");
            button.className = "answer-option";
            button.type = "button";
            button.innerHTML =
                `<span>${String.fromCharCode(65 + index)}.</span> ${escapeHTML(answer)}`;
            button.onclick = () => submitAnswer(index);
            answerList.appendChild(button);
        });
    }

    updateTimerDisplay();
    timerInterval = setInterval(countdown, 1000);
    showScreen("quizScreen");
}

// 16. แสดงเวลา
function updateTimerDisplay() {
    const timer = document.getElementById("timer");
    const timerBar = document.getElementById("timerBar");

    if (timer) timer.textContent = timeLeft;

    if (timerBar) {
        timerBar.style.width =
            `${(timeLeft / QUESTION_TIME) * 100}%`;
    }
}

// 17. นับถอยหลัง
function countdown() {
    if (answered) return;

    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        submitAnswer(-1);
    }
}

// 18. ตรวจคำตอบ และรอผู้เล่นกดข้อต่อไป
function submitAnswer(selectedIndex) {
    if (answered) return;

    answered = true;
    clearInterval(timerInterval);

    const question = stages[currentStage].questions[currentQuestion];
    const isCorrect = selectedIndex === question.correct;

    const buttons = document.querySelectorAll("#answerList button");

    buttons.forEach((button, index) => {
        button.disabled = true;

        if (index === question.correct) {
            button.classList.add("correct");
        } else if (index === selectedIndex) {
            button.classList.add("incorrect");
        }
    });

    const feedback = document.getElementById("feedback");

    if (isCorrect) {
        totalScore++;
        stageScores[currentStage]++;
        stageCorrect[currentStage]++;

        if (feedback) {
            feedback.innerHTML =
                `<p>ถูกต้อง! ${escapeHTML(question.explain)}</p>`;
        }
    } else {
        if (feedback) {
            feedback.innerHTML = selectedIndex === -1
                ? `<p>หมดเวลา! ${escapeHTML(question.explain)}</p>`
                : `<p>ยังไม่ถูกต้อง ${escapeHTML(question.explain)}</p>`;
        }
    }

    const scoreElement = document.getElementById("score");
    if (scoreElement) scoreElement.textContent = totalScore;

    // สร้างปุ่มให้ผู้เล่นกดเอง
    if (feedback) {
        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "primary-button";
        nextButton.textContent =
            currentQuestion === QUESTIONS_PER_STAGE - 1
                ? "ดูผลคะแนนด่านนี้"
                : "ข้อต่อไป";

        nextButton.onclick = nextQuestion;
        feedback.appendChild(nextButton);
        feedback.style.display = "block";
    }

    saveStudentProgress();
}

// 19. ไปข้อถัดไปเมื่อผู้เล่นกดปุ่ม
function nextQuestion() {
    if (!answered) return;

    currentQuestion++;

    if (currentQuestion < QUESTIONS_PER_STAGE) {
        startQuestion();
    } else {
        showStageResult();
    }
}

// 20. สรุปผลด่าน
function showStageResult() {
    clearInterval(timerInterval);

    const correct = stageCorrect[currentStage];
    const score = stageScores[currentStage];
    const stageResult = document.getElementById("stageResult");

    if (stageResult) {
        stageResult.innerHTML = `
            <h3>${escapeHTML(stages[currentStage].name)}</h3>
            <p>ตอบถูก ${correct} จาก ${QUESTIONS_PER_STAGE} ข้อ</p>
            <div class="final-score-card">
                <div class="final-score">${score} / 5</div>
                <p>คะแนนที่ได้รับในด่านนี้</p>
            </div>
            <p>${
                correct >= 4
                    ? "ยอดเยี่ยม! คุณผ่านภารกิจได้อย่างดี"
                    : correct >= 2
                        ? "ทำได้ดี! ลองทบทวนอีกนิดนะ"
                        : "ลองทบทวนบทเรียน แล้วพัฒนาคะแนนในด่านต่อไป"
            }</p>
            <button class="primary-button" type="button" onclick="continueAfterStage()">
                ${currentStage === TOTAL_STAGES - 1 ? "ดูผลคะแนนรวม" : "ไปด่านถัดไป"}
            </button>
        `;
    }

    showScreen("stageResultScreen");
    saveStudentProgress();
}

// 21. ไปด่านถัดไปเมื่อกดปุ่ม
function continueAfterStage() {
    if (currentStage < TOTAL_STAGES - 1) {
        startStage(currentStage + 1);
    } else {
        showFinalResult();
    }
}

// 22. บันทึกคะแนนนักเรียน
function saveStudentProgress(finished = false) {
    if (!currentUser || !roomCode || currentRole !== "student") return;

    const score = stageScores.reduce((sum, value) => sum + value, 0);

    database.ref(
        `rooms/${roomCode}/students/${currentUser.uid}`
    ).update({
        score,
        stageScores,
        stageCorrect,
        currentStage,
        currentQuestion,
        finished,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
    }).catch(error => {
        console.error("บันทึกคะแนนไม่สำเร็จ:", error);
    });
}

// 23. แสดงผลคะแนนรวม
function showFinalResult() {
    clearInterval(timerInterval);

    totalScore = stageScores.reduce((sum, value) => sum + value, 0);
    totalScore = Math.min(totalScore, MAX_SCORE);

    const finalScore = document.getElementById("finalScore");
    const resultMessage = document.getElementById("resultMessage");
    const stageScoresElement = document.getElementById("stageScores");

    if (finalScore) {
        finalScore.textContent = `${totalScore} / ${MAX_SCORE} คะแนน`;
    }

    if (resultMessage) {
        resultMessage.textContent = totalScore >= 16
            ? "ยอดเยี่ยม! คุณเป็นนักผจญภัยไมโครคอนโทรลเลอร์ตัวจริง"
            : totalScore >= 11
                ? "ทำได้ดีมาก! คุณมีความเข้าใจพื้นฐานแล้ว"
                : totalScore >= 6
                    ? "ผ่านภารกิจแล้ว อย่าลืมทบทวนบทเรียนเพิ่มเติม"
                    : "ขอบคุณที่ร่วมผจญภัย ลองฝึกฝนและกลับมาใหม่อีกครั้ง";
    }

    if (stageScoresElement) {
        stageScoresElement.innerHTML = stages.map((stage, index) => `
            <div class="stage-score-item">
                <strong>${escapeHTML(stage.name)}</strong>
                <p>คะแนน ${stageScores[index]} / 5 | ตอบถูก ${stageCorrect[index]}/5 ข้อ</p>
            </div>
        `).join("");
    }

    showScreen("resultScreen");
    playerFinished = true;
    saveStudentProgress(true);

    const restartButton = document.getElementById("restartButton");

    if (restartButton && currentRole === "student") {
        restartButton.style.display = "none";
    }

    if (currentRole === "student" && currentUser && roomCode) {
        database.ref(
            `rooms/${roomCode}/students/${currentUser.uid}`
        ).update({
            finished: true,
            finishedAt: firebase.database.ServerValue.TIMESTAMP
        }).catch(error => console.error(error));
    }
}

// 24. เล่นใหม่
function restartGame() {
    if (currentRole === "student" && playerFinished) {
        alert("คุณเล่นเกมในห้องนี้ครบแล้ว ไม่สามารถเล่นซ้ำได้");
        return;
    }

    resetGame();
    loadLesson();
    showScreen("learningScreen");
}

function resetGame() {
    clearInterval(timerInterval);

    currentStage = 0;
    currentQuestion = 0;
    totalScore = 0;
    stageScores = [0, 0, 0, 0];
    stageCorrect = [0, 0, 0, 0];
    timeLeft = QUESTION_TIME;
    answered = false;
}

// 25. กลับหน้าหลัก
function backToHome() {
    clearInterval(timerInterval);
    stopLessonAudio();
    showHome();
}

// 26. ทำความสะอาดข้อความ
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// 27. เชื่อมต่อ Firebase เพียงครั้งเดียว
window.addEventListener("load", async () => {
    try {
        const result = await auth.signInAnonymously();

        currentUser = result.user;
        firebaseReady = true;

        console.log("Firebase พร้อมใช้งาน", currentUser.uid);

        const roomFromURL =
            new URLSearchParams(window.location.search).get("room");

        if (roomFromURL) {
            const roomInput = document.getElementById("studentRoomCode");

            if (roomInput) {
                roomInput.value = roomFromURL;
                roomInput.readOnly = true;
            }

            showStudentJoin();
        } else {
            showHome();
        }

        database.ref(".info/connected").on("value", snapshot => {
            console.log(
                snapshot.val() === true
                    ? "เชื่อมต่อ Firebase สำเร็จ"
                    : "กำลังเชื่อมต่อ Firebase..."
            );
        });

    } catch (error) {
        firebaseReady = false;
        currentUser = null;

        console.error("Firebase authentication error:", error);

        alert(
            "เชื่อมต่อระบบไม่สำเร็จ: " +
            error.code +
            "\n" +
            error.message
        );
    }
});
