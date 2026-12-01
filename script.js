// ==========================================
// MICRO QUEST : ผจญภัยโลกไมโครคอนโทรลเลอร์
// TECH LAB ADVENTURE
// ระบบคะแนนรายบุคคล + คะแนนเฉลี่ยรายทีม
// คะแนนข้อละ 1 คะแนน / เวลาข้อละ 15 วินาที
// คะแนนเต็ม 20 คะแนนต่อคน
// ==========================================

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

const QUESTION_TIME = 15;
const MAX_SCORE = 20;
const TOTAL_STAGES = 4;
const QUESTIONS_PER_STAGE = 5;
const MAX_TEAM_MEMBERS = 5;

const stages = [
    {
        id: 1,
        title: "MICRO WORLD",
        subtitle: "พื้นฐานไมโครคอนโทรลเลอร์",
        description: "ทำความรู้จักกับไมโครคอนโทรลเลอร์",
        questions: [
            {
                question: "ไมโครคอนโทรลเลอร์คืออะไร",
                options: [
                    "คอมพิวเตอร์ขนาดเล็กที่ควบคุมการทำงาน",
                    "อุปกรณ์สำหรับเก็บประจุไฟฟ้า",
                    "อุปกรณ์สำหรับแปลงแรงดันไฟฟ้า",
                    "อุปกรณ์สำหรับป้องกันกระแสไฟฟ้า"
                ],
                answer: 0,
                explanation: "ไมโครคอนโทรลเลอร์เป็นวงจรรวมที่มีหน่วยประมวลผล หน่วยความจำ และพอร์ตอินพุตเอาต์พุต"
            },
            {
                question: "ส่วนใดทำหน้าที่ประมวลผลคำสั่ง",
                options: [
                    "LED",
                    "CPU",
                    "ตัวต้านทาน",
                    "สวิตช์"
                ],
                answer: 1,
                explanation: "CPU ทำหน้าที่ประมวลผลและควบคุมการทำงานตามคำสั่ง"
            },
            {
                question: "หน่วยความจำใช้สำหรับทำอะไร",
                options: [
                    "สร้างแสงสว่าง",
                    "เพิ่มแรงดันไฟฟ้า",
                    "เก็บข้อมูลและคำสั่ง",
                    "ลดกระแสไฟฟ้า"
                ],
                answer: 2,
                explanation: "หน่วยความจำใช้เก็บข้อมูลและคำสั่งที่จำเป็นต่อการทำงาน"
            },
            {
                question: "อุปกรณ์ใดเป็นตัวอย่างของอินพุต",
                options: [
                    "หลอดไฟ",
                    "ลำโพง",
                    "มอเตอร์",
                    "ปุ่มกด"
                ],
                answer: 3,
                explanation: "ปุ่มกดเป็นอุปกรณ์อินพุตที่ส่งสัญญาณเข้าสู่ไมโครคอนโทรลเลอร์"
            },
            {
                question: "อุปกรณ์ใดเป็นตัวอย่างของเอาต์พุต",
                options: [
                    "LED",
                    "ปุ่มกด",
                    "เซนเซอร์แสง",
                    "สวิตช์"
                ],
                answer: 0,
                explanation: "LED เป็นอุปกรณ์เอาต์พุตที่แสดงผลด้วยแสง"
            }
        ]
    },
    {
        id: 2,
        title: "ARDUINO ZONE",
        subtitle: "รู้จักบอร์ด Arduino",
        description: "เรียนรู้ส่วนประกอบและการใช้งานบอร์ด Arduino",
        questions: [
            {
                question: "Arduino Uno ใช้ไมโครคอนโทรลเลอร์รุ่นใด",
                options: [
                    "ATmega328P",
                    "ESP8266",
                    "Raspberry Pi",
                    "Intel Core i5"
                ],
                answer: 0,
                explanation: "Arduino Uno รุ่นมาตรฐานใช้ไมโครคอนโทรลเลอร์ ATmega328P"
            },
            {
                question: "พอร์ตใดใช้เชื่อมต่อ Arduino กับคอมพิวเตอร์",
                options: [
                    "HDMI",
                    "USB",
                    "VGA",
                    "Audio"
                ],
                answer: 1,
                explanation: "พอร์ต USB ใช้สำหรับเชื่อมต่อกับคอมพิวเตอร์เพื่อเขียนโปรแกรมและจ่ายไฟ"
            },
            {
                question: "ขา Digital ของ Arduino ใช้ทำอะไร",
                options: [
                    "วัดอุณหภูมิเท่านั้น",
                    "เก็บข้อมูลถาวร",
                    "รับหรือส่งสัญญาณดิจิทัล",
                    "เพิ่มกำลังไฟฟ้า"
                ],
                answer: 2,
                explanation: "ขา Digital ใช้รับหรือส่งสัญญาณระดับ HIGH และ LOW"
            },
            {
                question: "คำสั่งใดใช้กำหนดขาให้เป็นเอาต์พุต",
                options: [
                    "digitalWrite()",
                    "delay()",
                    "pinMode(pin, OUTPUT)",
                    "analogRead()"
                ],
                answer: 2,
                explanation: "pinMode(pin, OUTPUT) ใช้กำหนดขาที่ต้องการให้เป็นเอาต์พุต"
            },
            {
                question: "ไฟ LED บนบอร์ด Arduino Uno ที่ต่อกับขา 13 มักเรียกว่าอะไร",
                options: [
                    "Power",
                    "RX",
                    "TX",
                    "L"
                ],
                answer: 3,
                explanation: "ไฟ LED ที่เชื่อมต่อกับขา 13 บน Arduino Uno มักระบุด้วยตัวอักษร L"
            }
        ]
    },
    {
        id: 3,
        title: "CIRCUIT MISSION",
        subtitle: "ภารกิจอินพุตและเอาต์พุต",
        description: "ทดลองทำความเข้าใจการรับและส่งสัญญาณ",
        questions: [
            {
                question: "เซนเซอร์ทำหน้าที่ใดในระบบไมโครคอนโทรลเลอร์",
                options: [
                    "ตรวจจับค่าหรือสภาพแวดล้อม",
                    "แสดงผลเป็นตัวเลขเท่านั้น",
                    "เพิ่มแรงดันไฟฟ้า",
                    "ตัดวงจรไฟฟ้า"
                ],
                answer: 0,
                explanation: "เซนเซอร์ทำหน้าที่ตรวจจับค่าต่าง ๆ เช่น แสง อุณหภูมิ หรือระยะทาง"
            },
            {
                question: "หากต้องการให้ LED สว่าง ควรใช้อุปกรณ์ใดร่วมกับ Arduino",
                options: [
                    "หม้อแปลงขนาดใหญ่",
                    "ตัวต้านทาน",
                    "ฟิวส์แรงดันสูง",
                    "มอเตอร์"
                ],
                answer: 1,
                explanation: "ตัวต้านทานช่วยจำกัดกระแสที่ไหลผ่าน LED เพื่อป้องกันความเสียหาย"
            },
            {
                question: "สัญญาณ HIGH ในระบบดิจิทัลหมายถึงอะไร",
                options: [
                    "ไม่มีสัญญาณเสมอไป",
                    "วงจรขาด",
                    "สถานะลอจิกระดับสูง",
                    "อุปกรณ์เสีย"
                ],
                answer: 2,
                explanation: "HIGH หมายถึงสถานะลอจิกระดับสูง โดยแรงดันขึ้นอยู่กับระบบที่ใช้งาน"
            },
            {
                question: "คำสั่ง digitalWrite() ใช้ทำอะไร",
                options: [
                    "อ่านค่าอนาล็อก",
                    "หน่วงเวลา",
                    "กำหนดชนิดของขา",
                    "ส่งสัญญาณ HIGH หรือ LOW"
                ],
                answer: 3,
                explanation: "digitalWrite() ใช้กำหนดสถานะเอาต์พุตดิจิทัลเป็น HIGH หรือ LOW"
            },
            {
                question: "หากต้องการอ่านค่าจากเซนเซอร์อนาล็อก ควรใช้คำสั่งใด",
                options: [
                    "analogRead()",
                    "digitalWrite()",
                    "pinMode()",
                    "delay()"
                ],
                answer: 0,
                explanation: "analogRead() ใช้อ่านค่าจากขาอินพุตอนาล็อก"
            }
        ]
    },
    {
        id: 4,
        title: "SMART LIFE",
        subtitle: "ไมโครคอนโทรลเลอร์ในชีวิตประจำวัน",
        description: "ประยุกต์ใช้ความรู้กับสิ่งรอบตัว",
        questions: [
            {
                question: "ระบบเปิดไฟอัตโนมัติเมื่อมืดควรใช้อุปกรณ์ใดตรวจจับแสง",
                options: [
                    "มอเตอร์",
                    "LDR",
                    "ลำโพง",
                    "รีเลย์"
                ],
                answer: 1,
                explanation: "LDR เป็นตัวต้านทานไวแสง ใช้ตรวจจับความเข้มแสง"
            },
            {
                question: "ระบบรดน้ำต้นไม้อัตโนมัติควรใช้เซนเซอร์ใด",
                options: [
                    "เซนเซอร์เสียง",
                    "เซนเซอร์แสง",
                    "เซนเซอร์ความชื้นในดิน",
                    "เซนเซอร์สี"
                ],
                answer: 2,
                explanation: "เซนเซอร์ความชื้นในดินใช้ตรวจสอบความชื้นเพื่อควบคุมการรดน้ำ"
            },
            {
                question: "อุปกรณ์ใดเหมาะสำหรับสั่งเปิด-ปิดโหลดไฟฟ้าด้วยสัญญาณควบคุม",
                options: [
                    "LDR",
                    "ตัวต้านทาน",
                    "LED",
                    "รีเลย์"
                ],
                answer: 3,
                explanation: "รีเลย์ใช้เป็นสวิตช์ควบคุมการเปิด-ปิดวงจรไฟฟ้า"
            },
            {
                question: "ระบบบ้านอัจฉริยะมีประโยชน์อย่างไร",
                options: [
                    "ช่วยควบคุมอุปกรณ์ให้ทำงานอัตโนมัติ",
                    "ทำให้ใช้ไฟฟ้าได้ไม่จำกัด",
                    "ทำให้อุปกรณ์ไม่ต้องใช้พลังงาน",
                    "ทำให้ไม่ต้องบำรุงรักษา"
                ],
                answer: 0,
                explanation: "ระบบบ้านอัจฉริยะช่วยควบคุมและสั่งงานอุปกรณ์ต่าง ๆ ได้สะดวกขึ้น"
            },
            {
                question: "ก่อนต่อวงจรไมโครคอนโทรลเลอร์ควรทำสิ่งใด",
                options: [
                    "ต่อสายโดยไม่ตรวจสอบ",
                    "ตรวจสอบการต่อวงจรและแรงดันไฟฟ้า",
                    "จ่ายไฟทันทีทุกครั้ง",
                    "ถอดอุปกรณ์ป้องกันออก"
                ],
                answer: 1,
                explanation: "ควรตรวจสอบการต่อวงจรและแรงดันไฟฟ้าก่อนจ่ายไฟเพื่อความปลอดภัย"
            }
        ]
    }
];

// ==========================================
// ตัวแปรหลัก
// ==========================================

let currentUser = null;
let currentRoomCode = null;
let currentRoom = null;
let currentStageIndex = 0;
let currentQuestionIndex = 0;
let currentScore = 0;
let questionTimer = null;
let timeLeft = QUESTION_TIME;
let hasAnswered = false;
let lessonAudio = null;
let currentPlayerId = null;
let currentTeam = null;
let unsubscribeRoom = null;
let unsubscribePlayers = null;

let db = null;
let auth = null;

// ==========================================
// เริ่มต้น Firebase
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
    try {
        if (typeof firebase === "undefined") {
            console.error("ไม่พบ Firebase SDK");
            return;
        }

        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }

        auth = firebase.auth();
        db = firebase.database();

        await auth.signInAnonymously();

        currentUser = auth.currentUser;

        console.log("Firebase พร้อมใช้งาน");
        console.log("ผู้ใช้:", currentUser.uid);
    } catch (error) {
        console.error("Firebase initialization error:", error);
        alert("เชื่อมต่อระบบไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตและการตั้งค่า Firebase");
    }
});

// ==========================================
// ฟังก์ชันช่วยเหลือ
// ==========================================

function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
        screen.style.display = "none";
    });

    const target = document.getElementById(screenId);

    if (target) {
        target.classList.add("active");
        target.style.display = "block";
    } else {
        console.error("ไม่พบหน้าจอ:", screenId);
    }
}

function generateRoomCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

function getPlayerId() {
    if (currentUser && currentUser.uid) {
        return currentUser.uid;
    }

    let id = localStorage.getItem("microQuestPlayerId");

    if (!id) {
        id = "player_" + Math.random().toString(36).slice(2);
        localStorage.setItem("microQuestPlayerId", id);
    }

    return id;
}

function showMessage(message) {
    alert(message);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// ==========================================
// หน้าหลักและเลือกบทบาท
// ==========================================

function showRoleSelection() {
    showScreen("roleScreen");
}

function showTeacherSetup() {
    showScreen("teacherScreen");
}

function showStudentJoin() {
    showScreen("studentScreen");
}

// ==========================================
// สร้างห้องเกม
// ==========================================

async function createRoom() {
    if (!db || !currentUser) {
        showMessage("ระบบกำลังเชื่อมต่อ กรุณารอสักครู่แล้วลองใหม่");
        return;
    }

    const teacherNameInput = document.getElementById("teacherName");
    const teacherName = teacherNameInput?.value.trim() || "คุณครู";

    const roomCode = generateRoomCode();

    const roomData = {
        roomCode,
        teacherId: currentUser.uid,
        teacherName,
        status: "waiting",
        createdAt: firebase.database.ServerValue.TIMESTAMP,
        currentStage: 0,
        currentQuestion: 0,
        players: {},
        teams: {},
        completed: false
    };

    try {
        await db.ref("rooms/" + roomCode).set(roomData);

        currentRoomCode = roomCode;
        currentRoom = roomData;

        const codeElement = document.getElementById("roomCodeDisplay");

        if (codeElement) {
            codeElement.textContent = roomCode;
        }

        showScreen("roomScreen");
        listenToRoom(roomCode);

        console.log("สร้างห้องสำเร็จ:", roomCode);
    } catch (error) {
        console.error("Create room error:", error);
        showMessage("สร้างห้องไม่สำเร็จ กรุณาลองใหม่");
    }
}

// ==========================================
// เข้าร่วมห้องเกม
// ==========================================

async function joinRoom() {
    if (!db || !currentUser) {
        showMessage("ระบบกำลังเชื่อมต่อ กรุณารอสักครู่");
        return;
    }

    const codeInput = document.getElementById("roomCodeInput");
    const nameInput = document.getElementById("studentName");
    const teamInput = document.getElementById("teamSelect");

    const roomCode = codeInput?.value.trim();
    const playerName = nameInput?.value.trim();
    const teamName = teamInput?.value.trim() || "ทีม 1";

    if (!roomCode || !playerName) {
        showMessage("กรุณากรอกรหัสห้องและชื่อผู้เล่น");
        return;
    }

    try {
        const roomRef = db.ref("rooms/" + roomCode);
        const snapshot = await roomRef.once("value");

        if (!snapshot.exists()) {
            showMessage("ไม่พบห้องเกมนี้ กรุณาตรวจสอบรหัสห้อง");
            return;
        }

        const room = snapshot.val();

        if (room.status !== "waiting") {
            showMessage("ห้องนี้เริ่มเกมแล้ว ไม่สามารถเข้าร่วมได้");
            return;
        }

        const playerId = currentUser.uid;
        const players = room.players || {};

        const sameTeam = Object.values(players).filter(player => player.team === teamName);

        if (sameTeam.length >= MAX_TEAM_MEMBERS) {
            showMessage("ทีมนี้มีสมาชิกครบ 5 คนแล้ว");
            return;
        }

        const existingPlayer = players[playerId];

        if (existingPlayer?.completed) {
            showMessage("คุณเล่นห้องนี้ครบแล้ว");
            return;
        }

        const playerData = {
            id: playerId,
            name: playerName,
            team: teamName,
            score: existingPlayer?.score || 0,
            stage: existingPlayer?.stage || 0,
            question: existingPlayer?.question || 0,
            completed: existingPlayer?.completed || false,
            joinedAt: firebase.database.ServerValue.TIMESTAMP
        };

        await roomRef.child("players/" + playerId).set(playerData);

        currentRoomCode = roomCode;
        currentRoom = room;
        currentPlayerId = playerId;
        currentTeam = teamName;

        showScreen("lessonScreen");
        listenToRoom(roomCode);

    } catch (error) {
        console.error("Join room error:", error);
        showMessage("เข้าร่วมห้องไม่สำเร็จ กรุณาลองใหม่");
    }
}

// ==========================================
// ฟังข้อมูลห้องแบบเรียลไทม์
// ==========================================

function listenToRoom(roomCode) {
    if (!db) return;

    if (unsubscribeRoom) {
        unsubscribeRoom();
    }

    const roomRef = db.ref("rooms/" + roomCode);

    const callback = roomRef.on("value", snapshot => {
        if (!snapshot.exists()) return;

        currentRoom = snapshot.val();

        updateRoomDisplay(currentRoom);
    });

    unsubscribeRoom = () => roomRef.off("value", callback);
}

function updateRoomDisplay(room) {
    const codeElement = document.getElementById("roomCodeDisplay");

    if (codeElement) {
        codeElement.textContent = room.roomCode || currentRoomCode;
    }

    const playerList = document.getElementById("playerList");

    if (playerList) {
        const players = Object.values(room.players || {});

        playerList.innerHTML = players.map(player => `
            <div class="player-item">
                <span>${escapeHTML(player.name)}</span>
                <span>${escapeHTML(player.team)}</span>
            </div>
        `).join("");

        if (players.length === 0) {
            playerList.innerHTML = "<p>รอผู้เล่นเข้าร่วมห้อง...</p>";
        }
    }
}

// ==========================================
// เริ่มบทเรียนและเสียง
// ==========================================

function playLessonAudio() {
    if (!lessonAudio) {
        lessonAudio = new Audio("lesson1.mp3");
    }

    lessonAudio.play().catch(error => {
        console.error("Audio error:", error);
        showMessage("ไม่สามารถเล่นเสียงได้ กรุณาตรวจสอบไฟล์ lesson1.mp3");
    });
}

function stopLessonAudio() {
    if (lessonAudio) {
        lessonAudio.pause();
        lessonAudio.currentTime = 0;
    }
}

function startMultiplayerGame() {
    stopLessonAudio();

    if (!currentRoomCode || !currentPlayerId) {
        showMessage("กรุณาเข้าร่วมห้องก่อนเริ่มเกม");
        return;
    }

    if (currentRoom?.players?.[currentPlayerId]?.completed) {
        showMessage("คุณเล่นครบทั้ง 4 ด่านแล้ว");
        return;
    }

    currentStageIndex = currentRoom?.players?.[currentPlayerId]?.stage || 0;
    currentQuestionIndex = currentRoom?.players?.[currentPlayerId]?.question || 0;
    currentScore = currentRoom?.players?.[currentPlayerId]?.score || 0;

    showStages();
}

// ==========================================
// เลือกด่าน
// ==========================================

function showStages() {
    showScreen("stageScreen");

    const stageContainer = document.getElementById("stageList");

    if (!stageContainer) return;

    stageContainer.innerHTML = stages.map((stage, index) => `
        <button class="stage-card" onclick="startStage(${index})">
            <span class="stage-number">ด่าน ${index + 1}</span>
            <strong>${escapeHTML(stage.title)}</strong>
            <span>${escapeHTML(stage.subtitle)}</span>
        </button>
    `).join("");
}

function startStage(stageIndex) {
    if (stageIndex < 0 || stageIndex >= stages.length) return;

    currentStageIndex = stageIndex;
    currentQuestionIndex = 0;

    startQuestion();
}

// ==========================================
// เริ่มคำถาม
// ==========================================

function startQuestion() {
    clearInterval(questionTimer);
    hasAnswered = false;
    timeLeft = QUESTION_TIME;

    const stage = stages[currentStageIndex];

    if (!stage) {
        finishGame();
        return;
    }

    if (currentQuestionIndex >= stage.questions.length) {
        finishStage();
        return;
    }

    const question = stage.questions[currentQuestionIndex];

    showScreen("quizScreen");

    const stageTitle = document.getElementById("currentStageTitle");
    const questionNumber = document.getElementById("questionNumber");
    const questionText = document.getElementById("questionText");
    const optionsContainer = document.getElementById("answerOptions");

    if (stageTitle) {
        stageTitle.textContent = stage.title;
    }

    if (questionNumber) {
        questionNumber.textContent =
            `ข้อ ${currentQuestionIndex + 1} / ${stage.questions.length}`;
    }

    if (questionText) {
        questionText.textContent = question.question;
    }

    if (optionsContainer) {
        optionsContainer.innerHTML = question.options.map((option, index) => `
            <button class="answer-option" onclick="submitAnswer(${index})">
                ${String.fromCharCode(65 + index)}. ${escapeHTML(option)}
            </button>
        `).join("");
    }

    updateTimerDisplay();
    startTimer();
}

// ==========================================
// นับเวลาถอยหลัง
// ==========================================

function startTimer() {
    clearInterval(questionTimer);

    questionTimer = setInterval(() => {
        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(questionTimer);
            timeOutQuestion();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const timerElement = document.getElementById("timer");

    if (timerElement) {
        timerElement.textContent = timeLeft;
    }
}

function timeOutQuestion() {
    if (hasAnswered) return;

    hasAnswered = true;

    const feedback = document.getElementById("feedback");

    if (feedback) {
        feedback.textContent = "หมดเวลา!";
        feedback.style.display = "block";
    }

    setTimeout(() => {
        nextQuestion();
    }, 1200);
}

// ==========================================
// ตรวจคำตอบ
// ==========================================

async function submitAnswer(selectedIndex) {
    if (hasAnswered) return;

    hasAnswered = true;
    clearInterval(questionTimer);

    const stage = stages[currentStageIndex];
    const question = stage.questions[currentQuestionIndex];
    const isCorrect = selectedIndex === question.answer;

    if (isCorrect) {
        currentScore++;
    }

    const buttons = document.querySelectorAll(".answer-option");

    buttons.forEach((button, index) => {
        button.disabled = true;

        if (index === question.answer) {
            button.classList.add("correct");
        } else if (index === selectedIndex && !isCorrect) {
            button.classList.add("incorrect");
        }
    });

    const feedback = document.getElementById("feedback");

    if (feedback) {
        feedback.style.display = "block";
        feedback.textContent = isCorrect
            ? "ถูกต้อง! " + question.explanation
            : "ยังไม่ถูกต้อง " + question.explanation;
    }

    await savePlayerProgress();

    setTimeout(() => {
        nextQuestion();
    }, 1800);
}

// ==========================================
// บันทึกความคืบหน้า
// ==========================================

async function savePlayerProgress() {
    if (!db || !currentRoomCode || !currentPlayerId) return;

    const playerRef = db.ref(
        `rooms/${currentRoomCode}/players/${currentPlayerId}`
    );

    try {
        await playerRef.update({
            score: currentScore,
            stage: currentStageIndex,
            question: currentQuestionIndex + 1,
            updatedAt: firebase.database.ServerValue.TIMESTAMP
        });
    } catch (error) {
        console.error("Save progress error:", error);
    }
}

// ==========================================
// ไปข้อถัดไป
// ==========================================

function nextQuestion() {
    currentQuestionIndex++;

    if (currentQuestionIndex >= stages[currentStageIndex].questions.length) {
        finishStage();
    } else {
        startQuestion();
    }
}

// ==========================================
// จบด่าน
// ==========================================

async function finishStage() {
    clearInterval(questionTimer);

    const nextStage = currentStageIndex + 1;

    if (nextStage >= TOTAL_STAGES) {
        finishGame();
        return;
    }

    currentStageIndex = nextStage;
    currentQuestionIndex = 0;

    await savePlayerProgress();

    showScreen("stageCompleteScreen");

    const message = document.getElementById("stageCompleteMessage");

    if (message) {
        message.textContent =
            `ผ่านด่าน ${currentStageIndex} แล้ว! เตรียมเข้าสู่ด่านต่อไป`;
    }
}

// ==========================================
// จบเกม
// ==========================================

async function finishGame() {
    clearInterval(questionTimer);

    if (db && currentRoomCode && currentPlayerId) {
        try {
            await db.ref(
                `rooms/${currentRoomCode}/players/${currentPlayerId}`
            ).update({
                score: currentScore,
                stage: TOTAL_STAGES,
                question: QUESTIONS_PER_STAGE,
                completed: true,
                completedAt: firebase.database.ServerValue.TIMESTAMP
            });
        } catch (error) {
            console.error("Finish game save error:", error);
        }
    }

    showScreen("resultScreen");

    const scoreElement = document.getElementById("finalScore");

    if (scoreElement) {
        scoreElement.textContent = `${currentScore} / ${MAX_SCORE}`;
    }

    await showTeamResults();
}

// ==========================================
// แสดงคะแนนรายทีม
// ==========================================

async function showTeamResults() {
    if (!db || !currentRoomCode) return;

    try {
        const snapshot = await db.ref(
            `rooms/${currentRoomCode}/players`
        ).once("value");

        const players = snapshot.val() || {};
        const teams = {};

        Object.values(players).forEach(player => {
            const teamName = player.team || "ทีม 1";

            if (!teams[teamName]) {
                teams[teamName] = [];
            }

            teams[teamName].push(player);
        });

        const resultContainer = document.getElementById("teamResults");

        if (!resultContainer) return;

        resultContainer.innerHTML = Object.entries(teams).map(([teamName, members]) => {
            const totalScore = members.reduce(
                (sum, member) => sum + (Number(member.score) || 0),
                0
            );

            const average = members.length
                ? (totalScore / members.length).toFixed(2)
                : "0.00";

            const memberHTML = members.map(member => `
                <li>
                    ${escapeHTML(member.name)}
                    — ${Number(member.score) || 0} คะแนน
                    ${member.completed ? "✓" : "(ยังเล่นไม่จบ)"}
                </li>
            `).join("");

            return `
                <div class="team-result-card">
                    <h3>${escapeHTML(teamName)}</h3>
                    <p>คะแนนรวมทีม: ${totalScore}</p>
                    <p>คะแนนเฉลี่ยทีม: ${average}</p>
                    <ul>${memberHTML}</ul>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Team results error:", error);
    }
}

// ==========================================
// เล่นใหม่ / กลับหน้าหลัก
// ==========================================

function restartGame() {
    clearInterval(questionTimer);
    stopLessonAudio();

    currentStageIndex = 0;
    currentQuestionIndex = 0;
    currentScore = 0;
    hasAnswered = false;

    if (currentRoomCode && currentPlayerId) {
        showScreen("lessonScreen");
    } else {
        showScreen("homeScreen");
    }
}

function backToHome() {
    clearInterval(questionTimer);
    stopLessonAudio();

    if (unsubscribeRoom) {
        unsubscribeRoom();
        unsubscribeRoom = null;
    }

    currentRoomCode = null;
    currentRoom = null;
    currentPlayerId = null;
    currentTeam = null;
    currentStageIndex = 0;
    currentQuestionIndex = 0;
    currentScore = 0;

    showScreen("homeScreen");
}

// ==========================================
// QR CODE
// ==========================================

function showQRCode() {
    const qrContainer = document.getElementById("qrCode");

    if (!qrContainer || !currentRoomCode) return;

    const joinURL = window.location.href;

    qrContainer.innerHTML = "";

    if (typeof QRCode !== "undefined") {
        new QRCode(qrContainer, {
            text: joinURL,
            width: 160,
            height: 160
        });
    } else {
        qrContainer.innerHTML = `
            <p>รหัสห้อง: ${escapeHTML(currentRoomCode)}</p>
        `;
    }
}

// ==========================================
// คัดลอกรหัสห้อง
// ==========================================

async function copyRoomCode() {
    if (!currentRoomCode) return;

    try {
        await navigator.clipboard.writeText(currentRoomCode);
        showMessage("คัดลอกรหัสห้องแล้ว");
    } catch (error) {
        showMessage("รหัสห้อง: " + currentRoomCode);
    }
}

// ==========================================
// เริ่มเกมสำหรับครู
// ==========================================

async function teacherStartGame() {
    if (!db || !currentRoomCode) {
        showMessage("ไม่พบห้องเกม");
        return;
    }

    try {
        await db.ref("rooms/" + currentRoomCode).update({
            status: "playing",
            startedAt: firebase.database.ServerValue.TIMESTAMP
        });

        showMessage("เริ่มเกมแล้ว ให้นักเรียนเข้าสู่บทเรียนและเริ่มเล่นได้");
    } catch (error) {
        console.error("Teacher start error:", error);
        showMessage("ไม่สามารถเริ่มเกมได้");
    }
}

// ==========================================
// ออกจากห้อง
// ==========================================

async function leaveRoom() {
    clearInterval(questionTimer);
    stopLessonAudio();

    if (db && currentRoomCode && currentPlayerId) {
        try {
            await db.ref(
                `rooms/${currentRoomCode}/players/${currentPlayerId}`
            ).remove();
        } catch (error) {
            console.error("Leave room error:", error);
        }
    }

    backToHome();
}

// ==========================================
// ตรวจสอบสถานะระบบ
// ==========================================

window.addEventListener("beforeunload", () => {
    clearInterval(questionTimer);

    if (lessonAudio) {
        lessonAudio.pause();
    }
});

// ==========================================
// แสดงข้อมูลเริ่มต้นใน Console
// ==========================================

console.log("==================================");
console.log("MICRO QUEST พร้อมทำงาน");
console.log("จำนวนด่าน:", TOTAL_STAGES);
console.log("จำนวนข้อต่อด่าน:", QUESTIONS_PER_STAGE);
console.log("คะแนนเต็ม:", MAX_SCORE);
console.log("เวลาต่อข้อ:", QUESTION_TIME, "วินาที");
console.log("==================================");
