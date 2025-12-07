// Основные переменные
let scene, camera, renderer, controls;
let room, desk, chair, bookshelf, lamp;
let lampLight, upLight, ambientUpLight, windowLight;
let shadowsEnabled = true;
let wireframeEnabled = false;
let textures = {
    wood: [
        'https://threejs.org/examples/textures/hardwood2_diffuse.jpg',
        'https://threejs.org/examples/textures/hardwood2_bump.jpg',
        'https://threejs.org/examples/textures/carbon/Carbon.png'
    ],
    currentWood: 0
};

// Загрузчик моделей
const loader = new THREE.GLTFLoader();

// Инициализация сцены
function init() {
    // Создание сцены
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);

    // Камера
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(5, 3, 5);

    // Рендерер
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.body.appendChild(renderer.domElement);

    // Управление камерой
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Освещение
    setupLighting();

    // Создание объектов кабинета
    createRoom();
    createDesk();
    createChair();
    createBookshelf();
    createLamp();
    createComputer();
    createBooks();
    createDecorations();
    
    // Загрузка готовых моделей
    loadReadyModels();

    // Обработчики событий
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('keydown', onKeyDown);
}

// Настройка освещения
function setupLighting() {
    // Окружающее освещение
    ambientUpLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientUpLight);

    // Верхний свет
    upLight = new THREE.DirectionalLight(0x404040, 0.8);
    upLight.position.set(0, 8, 0);
    upLight.target.position.set(0, 0, 0); // В центр комнаты
    scene.add(upLight.target);
    upLight.castShadow = true;
    
    // Настройки теней для направленного света
    upLight.shadow.mapSize.width = 4096;
    upLight.shadow.mapSize.height = 4096;
    upLight.shadow.camera.near = 0.1;
    upLight.shadow.camera.far = 100;
    upLight.shadow.camera.left = -30;
    upLight.shadow.camera.right = 30;
    upLight.shadow.camera.top = 30;
    upLight.shadow.camera.bottom = -30;
    upLight.shadow.bias = -0.001;
    upLight.shadow.radius = 2;
    
    scene.add(upLight);
}

// Создание комнаты с отверстием для окна
function createRoom() {
    const roomGroup = new THREE.Group();
    
    // Пол
    const floorGeometry = new THREE.PlaneGeometry(20, 20);
    const floorTexture = new THREE.TextureLoader().load(
        'https://threejs.org/examples/textures/hardwood2_bump.jpg'
    );
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(4, 4);
    
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        map: floorTexture,
        roughness: 0.8,
        metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    roomGroup.add(floor);

    const wallTexture = new THREE.TextureLoader().load(
        'https://threejs.org/examples/textures/waternormals.jpg'
    );
    wallTexture.wrapS = wallTexture.wrapT = THREE.RepeatWrapping;
    wallTexture.repeat.set(1, 1);

    // Общий материал для всех стен
    const wallMaterial = new THREE.MeshStandardMaterial({ 
        map: wallTexture,
        roughness: 0.7,
        metalness: 0.1
    });

    // Создание задней стены с отверстием для окна
    const wallWidth = 20;
    const wallHeight = 8;
    const wallThickness = 0.2;
    const windowWidth = 6;
    const windowHeight = 4;
    const windowX = 5; // Смещение окна вправо от центра
    const windowY = 5; // Высота центра окна от пола

    // Создаем заднюю стену из 5 частей, чтобы сделать отверстие для окна
    // Левая часть стены
    const leftWallWidth = windowWidth * 2;
    const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(leftWallWidth, wallHeight, wallThickness),
        wallMaterial
    );
    leftWall.position.set(-wallWidth/2 + leftWallWidth/2, wallHeight/2, -wallWidth/2);
    leftWall.receiveShadow = true;
    roomGroup.add(leftWall);

    // Правая часть стены
    const rightWallWidth = wallWidth - leftWallWidth - windowWidth;
    const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(rightWallWidth, wallHeight, wallThickness),
        wallMaterial
    );
    rightWall.position.set(wallWidth - windowWidth - windowX, wallHeight/2, -wallWidth/2);
    rightWall.receiveShadow = true;
    roomGroup.add(rightWall);

    // Нижняя часть стены (под окном)
    const bottomWallHeight = windowY - windowHeight/2;
    const bottomWall = new THREE.Mesh(
        new THREE.BoxGeometry(windowWidth, bottomWallHeight, wallThickness),
        wallMaterial
    );
    bottomWall.position.set(windowX, bottomWallHeight/2, -wallWidth/2);
    bottomWall.receiveShadow = true;
    roomGroup.add(bottomWall);

    // Верхняя часть стены (над окном)
    const topWallHeight = wallHeight - windowHeight - bottomWallHeight;
    const topWall = new THREE.Mesh(
        new THREE.BoxGeometry(windowWidth, topWallHeight, wallThickness),
        wallMaterial
    );
    topWall.position.set(windowX, wallHeight - topWallHeight/2, -wallWidth/2);
    topWall.receiveShadow = true;
    roomGroup.add(topWall);

    // Передняя стена (без окна)
    const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, wallHeight, wallThickness),
        wallMaterial
    );
    frontWall.position.set(0, wallHeight/2, wallWidth/2);
    frontWall.receiveShadow = true;
    roomGroup.add(frontWall);

    // Боковые стены
    const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, wallHeight, wallWidth),
        wallMaterial
    );
    
    const leftSideWall = sideWall.clone();
    leftSideWall.position.set(-wallWidth/2, wallHeight/2, 0);
    leftSideWall.receiveShadow = true;
    roomGroup.add(leftSideWall);

    const rightSideWall = sideWall.clone();
    rightSideWall.position.set(wallWidth/2, wallHeight/2, 0);
    rightSideWall.receiveShadow = true;
    roomGroup.add(rightSideWall);

    // Потолок
    const ceilingMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xe8e8e8,
        roughness: 0.9,
        metalness: 0.05
    });
    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(wallWidth, wallWidth),
        ceilingMaterial
    );
    ceiling.position.y = wallHeight;
    ceiling.rotation.x = Math.PI / 2;
    ceiling.receiveShadow = true;
    roomGroup.add(ceiling);

    // Создаем оконную раму
    const windowFrameGroup = new THREE.Group();
    
    // Материал для оконной рамы
    const frameMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513,
        roughness: 0.6,
        metalness: 0.2
    });

    // Верхняя часть рамы
    const topFrame = new THREE.Mesh(
        new THREE.BoxGeometry(windowWidth + 0.3, 0.2, 0.15),
        frameMaterial
    );
    topFrame.position.set(windowX, windowY + windowHeight/2 + 0.1, -wallWidth/2 + wallThickness/2 + 0.075);
    topFrame.castShadow = true;
    windowFrameGroup.add(topFrame);

    // Нижняя часть рамы
    const bottomFrame = new THREE.Mesh(
        new THREE.BoxGeometry(windowWidth + 0.3, 0.2, 0.15),
        frameMaterial
    );
    bottomFrame.position.set(windowX, windowY - windowHeight/2 - 0.1, -wallWidth/2 + wallThickness/2 + 0.075);
    bottomFrame.castShadow = true;
    windowFrameGroup.add(bottomFrame);

    // Левая часть рамы
    const leftFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, windowHeight + 0.3, 0.15),
        frameMaterial
    );
    leftFrame.position.set(windowX - windowWidth/2 - 0.1, windowY, -wallWidth/2 + wallThickness/2 + 0.075);
    leftFrame.castShadow = true;
    windowFrameGroup.add(leftFrame);

    // Правая часть рамы
    const rightFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, windowHeight + 0.3, 0.15),
        frameMaterial
    );
    rightFrame.position.set(windowX + windowWidth/2 + 0.1, windowY, -wallWidth/2 + wallThickness/2 + 0.075);
    rightFrame.castShadow = true;
    windowFrameGroup.add(rightFrame);

    // Добавляем раму в комнату
    roomGroup.add(windowFrameGroup);

    // Стекло окна
    const glassGeometry = new THREE.BoxGeometry(windowWidth, windowHeight, 0.05);
    const glassMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        transparent: true,
        opacity: 0.1, // Очень прозрачное
        metalness: 0.9,
        roughness: 0.05,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const glass = new THREE.Mesh(glassGeometry, glassMaterial);
    glass.position.set(windowX, windowY, -wallWidth/2 + wallThickness/2 - 0.025);
    glass.castShadow = false;
    glass.receiveShadow = false;
    roomGroup.add(glass);

    // Дверь
    const doorWidth = 3;
    const doorHeight = 6;
    const doorX = 6; // Положение двери от центра стены
    const doorGroup = new THREE.Group();
    
    // Материал для двери
    const doorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513, // Темное дерево
        roughness: 0.6,
        metalness: 0.1
    });
    
    // Дверное полотно
    const doorPanel = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, doorHeight - 0.2, doorWidth - 0.2),
        doorMaterial
    );
    doorPanel.position.set(-wallWidth/2 + wallThickness/2, doorHeight/2, doorX);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    doorGroup.add(doorPanel);
    
    // Дверная рама
    const doorFrameMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x654321,
        roughness: 0.5,
        metalness: 0.05
    });
    
    // Верхняя перекладина рамы
    const doorTopFrame = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, 0.2, doorWidth + 0.2),
        doorFrameMaterial
    );
    doorTopFrame.position.set(-wallWidth/2 + wallThickness, doorHeight, doorX);
    doorTopFrame.castShadow = true;
    doorGroup.add(doorTopFrame);
    
    // Боковые стойки рамы
    const doorSideFrame = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, doorHeight + 0.2, 0.2),
        doorFrameMaterial
    );
    
    // Левая стойка
    const doorLeftFrame = doorSideFrame.clone();
    doorLeftFrame.position.set(-wallWidth/2 + wallThickness, doorHeight/2, doorX - doorWidth/2);
    doorLeftFrame.castShadow = true;
    doorGroup.add(doorLeftFrame);
    
    // Правая стойка
    const doorRightFrame = doorSideFrame.clone();
    doorRightFrame.position.set(-wallWidth/2 + wallThickness, doorHeight/2, doorX + doorWidth/2);
    doorRightFrame.castShadow = true;
    doorGroup.add(doorRightFrame);
    
    // Дверная ручка
    const handleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 8);
    const handleMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xCCCCCC,
        metalness: 0.9,
        roughness: 0.2
    });
    const doorHandle = new THREE.Mesh(handleGeometry, handleMaterial);
    doorHandle.position.set(-wallWidth/2 + wallThickness, doorHeight/2 - 0.4, doorX - doorWidth/2 + 0.3);
    doorHandle.rotation.z = Math.PI / 2;
    doorHandle.castShadow = true;
    doorGroup.add(doorHandle);
    
    // Добавляем дверь в комнату
    roomGroup.add(doorGroup);

    // Свет из окна (SpotLight для создания эффекта солнечного луча)
    windowLight = new THREE.SpotLight(0xffffff, 1.2);
    windowLight.position.set(windowX, windowY, -wallWidth/2 - 2); // Позиция снаружи окна
    windowLight.target.position.set(windowX, windowY, 0); // Направляем в комнату
    windowLight.angle = Math.PI / 4; // Угол рассеивания
    windowLight.penumbra = 0.8; // Мягкие края
    windowLight.decay = 1.5; // Затухание
    windowLight.distance = 25; // Дальность
    windowLight.castShadow = true;
    
    // Настройка теней для света из окна
    windowLight.shadow.mapSize.width = 2048;
    windowLight.shadow.mapSize.height = 2048;
    windowLight.shadow.camera.near = 0.5;
    windowLight.shadow.camera.far = 30;
    windowLight.shadow.bias = -0.0001;
    
    roomGroup.add(windowLight);
    roomGroup.add(windowLight.target);

    scene.add(roomGroup);
    room = roomGroup;
}

// Создание стола
function createDesk() {
    const deskGroup = new THREE.Group();
    
    // Загрузка текстуры дерева для стола
    const textureLoader = new THREE.TextureLoader();
    const woodTexture = textureLoader.load(textures.wood[textures.currentWood]);
    woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(2, 1);

    const deskMaterial = new THREE.MeshStandardMaterial({ 
        map: woodTexture,
        roughness: 0.6,
        metalness: 0.1
    });

    // Столешница
    const tableTop = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.2, 2),
        deskMaterial
    );
    tableTop.position.set(0, 1.2, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    deskGroup.add(tableTop);

    // Ножки стола
    const legGeometry = new THREE.BoxGeometry(0.2, 1.15, 0.2);
    const legPositions = [
        [-1.9, 0.55, -0.9],
        [1.9, 0.55, -0.9],
        [-1.9, 0.55, 0.9],
        [1.9, 0.55, 0.9]
    ];

    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, deskMaterial);
        leg.position.set(...pos);
        leg.castShadow = true;
        deskGroup.add(leg);
    });

    deskGroup.position.set(0, 0, -2);
    scene.add(deskGroup);
    desk = deskGroup;
}

// Создание кресла
function createChair() {
    const chairGroup = new THREE.Group();
    
    const chairMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x001133,
        roughness: 0.8,
        metalness: 0.2
    });

    // Спинка кресла
    const back = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 2, 0.1),
        chairMaterial
    );
    back.position.set(0, 1.5, -0.5);
    back.castShadow = true;
    chairGroup.add(back);

    // Сидение
    const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.2, 1.5),
        chairMaterial
    );
    seat.position.set(0, 0.7, 0);
    seat.castShadow = true;
    chairGroup.add(seat);

    // Ножки кресла
    const chairLegGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8);
    const chairLegPositions = [
        [-0.6, 0.35, -0.6],
        [0.6, 0.35, -0.6],
        [-0.6, 0.35, 0.6],
        [0.6, 0.35, 0.6]
    ];

    chairLegPositions.forEach(pos => {
        const leg = new THREE.Mesh(chairLegGeometry, chairMaterial);
        leg.position.set(...pos);
        leg.castShadow = true;
        chairGroup.add(leg);
    });

    // Подлокотники
    const armGeometry = new THREE.BoxGeometry(0.1, 0.5, 1);
    const leftArm = new THREE.Mesh(armGeometry, chairMaterial);
    leftArm.position.set(-0.8, 1, 0);
    leftArm.castShadow = true;
    chairGroup.add(leftArm);

    const rightArm = leftArm.clone();
    rightArm.position.x = 0.8;
    chairGroup.add(rightArm);
    chairGroup.rotation.y = Math.PI; // 180 градусов
    chairGroup.position.set(0, 0, 0.8);
    
    scene.add(chairGroup);
    chair = chairGroup;
}

// Создание книжной полки
function createBookshelf() {
    const shelfGroup = new THREE.Group();
    
    const shelfMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x001133,
        roughness: 0.7,
        metalness: 0.1
    });

    // Основная конструкция
    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(3, 5, 0.2),
        shelfMaterial
    );
    frame.position.set(6, 2.5, 9.9);
    frame.castShadow = true;
    shelfGroup.add(frame);

    // Полки
    const shelfGeometry = new THREE.BoxGeometry(2.8, 0.1, 0.7);
    for(let i = 0; i < 4; i++) {
        const shelf = new THREE.Mesh(shelfGeometry, shelfMaterial);
        shelf.position.set(6, 1 + i * 1.2, 9.5);
        shelf.castShadow = true;
        shelfGroup.add(shelf);
    }

    scene.add(shelfGroup);
    bookshelf = shelfGroup;
}

// Создание настольной лампы
function createLamp() {
    const lampGroup = new THREE.Group();
    
    // Основание
    const baseGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.1, 16);
    const baseMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        metalness: 0.8,
        roughness: 0.2
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(1.5, 1.3, -1.5);
    base.castShadow = true;
    lampGroup.add(base);

    // Стойка
    const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    const stem = new THREE.Mesh(stemGeometry, baseMaterial);
    stem.position.set(1.5, 1.85, -1.5);
    stem.castShadow = true;
    lampGroup.add(stem);

    // Абажур
    const shadeGeometry = new THREE.ConeGeometry(0.4, 0.6, 16);
    const shadeMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffdd99,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
    });
    const shade = new THREE.Mesh(shadeGeometry, shadeMaterial);
    shade.position.set(1.5, 2.2, -1.5);
    shade.rotation.x = Math.PI;
    shade.castShadow = true;
    lampGroup.add(shade);

    // Источник света лампы
    lampLight = new THREE.PointLight(0xffdc7a, 0.5, 6);
    lampLight.position.set(1.5, 2.1, -1.5);
    lampLight.castShadow = true;
    
    // Настройка качества теней
    lampLight.shadow.mapSize.width = 1024;
    lampLight.shadow.mapSize.height = 1024;
    
    lampGroup.add(lampLight);
    scene.add(lampGroup);
    lamp = lampGroup;
}

// Создание компьютера
function createComputer() {
    const computerGroup = new THREE.Group();
    
    // Монитор
    const screenGeometry = new THREE.BoxGeometry(1.5, 1, 0.05);
    const screenMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x000011,
        emissive: 0x001133, // Свечение
        emissiveIntensity: 0.3,
        metalness: 0.9,
        roughness: 0.1
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.set(0, 0.7, 0.1); // На столе
    screen.castShadow = true;
    computerGroup.add(screen);

    // Подставка монитора
    const standGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.3);
    const stand = new THREE.Mesh(standGeometry, screenMaterial);
    stand.position.set(0, 0.25, -0.05);
    stand.castShadow = true;
    computerGroup.add(stand);

    // Клавиатура
    const keyboardGeometry = new THREE.BoxGeometry(1.2, 0.05, 0.4);
    const keyboardMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x222222,
        metalness: 0.5,
        roughness: 0.4
    });
    const keyboard = new THREE.Mesh(keyboardGeometry, keyboardMaterial);
    keyboard.position.set(0, 0.25, 0.7);
    keyboard.castShadow = true;
    computerGroup.add(keyboard);

    // Мышь
    const mouseGeometry = new THREE.BoxGeometry(0.15, 0.05, 0.2);
    const mouse = new THREE.Mesh(mouseGeometry, keyboardMaterial);
    mouse.position.set(0.9, 0.25, 0.8);
    mouse.castShadow = true;
    computerGroup.add(mouse);

    // Размещаем компьютер на столе
    computerGroup.position.set(0, 1.1, -2); // На столешнице
    scene.add(computerGroup);
}

// Создание книг
function createBooks() {
    const bookColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff];
    
    for(let i = 0; i < 10; i++) {
        const bookGroup = new THREE.Group();
        
        const color = bookColors[Math.floor(Math.random() * bookColors.length)];
        const bookMaterial = new THREE.MeshStandardMaterial({ 
            color: color,
            roughness: 0.8
        });

        // Книга
        const width = 0.15 + Math.random() * 0.1;
        const height = 0.02 + Math.random() * 0.02;
        const depth = 0.2 + Math.random() * 0.1;
        
        const bookGeometry = new THREE.BoxGeometry(width, height, depth);
        const book = new THREE.Mesh(bookGeometry, bookMaterial);
        book.castShadow = true;
        bookGroup.add(book);

        // Корешок (отдельный материал)
        const spineMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x333333,
            roughness: 0.6
        });
        const spineGeometry = new THREE.BoxGeometry(0.01, height, depth);
        const spine = new THREE.Mesh(spineGeometry, spineMaterial);
        spine.position.x = -width/2 - 0.005;
        bookGroup.add(spine);

        // Позиционирование на полке
        const shelfIndex = Math.floor(Math.random() * 4);
        const xPos = 5 + Math.random() * 1.5;
        const yPos = 1.05 + shelfIndex * 1.2;
        const zPos = 9.4;
        
        bookGroup.position.set(xPos, yPos, zPos);
        bookGroup.rotation.y = Math.random() * Math.PI * 0.1;
        
        scene.add(bookGroup);
    }
}

// Создание декоративных элементов
function createDecorations() {
    // Растение
    const plantGroup = new THREE.Group();
    
    // Горшок
    const potGeometry = new THREE.CylinderGeometry(0.3, 0.25, 0.3, 16);
    const potMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513,
        roughness: 0.7
    });
    const pot = new THREE.Mesh(potGeometry, potMaterial);
    pot.position.set(5, 0.15, -5);
    pot.castShadow = true;
    plantGroup.add(pot);

    // Листья
    const leafMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x228B22,
        roughness: 0.9
    });
    
    for(let i = 0; i < 10; i++) {
        const leafGeometry = new THREE.SphereGeometry(0.1 + Math.random() * 0.1, 8, 8);
        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        leaf.position.set(
            5 + (Math.random() - 0.5) * 0.3,
            0.4 + Math.random() * 0.5,
            -5 + (Math.random() - 0.5) * 0.3
        );
        leaf.castShadow = true;
        plantGroup.add(leaf);
    }

    scene.add(plantGroup);

    // Картина на стене
    const frameGeometry = new THREE.BoxGeometry(2, 1.5, 0.1);
    const frameMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513,
        roughness: 0.6
    });
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    frame.position.set(-5, 4, -9.9);
    frame.castShadow = true;
    scene.add(frame);

    // Изображение в картине
    const texture = new THREE.TextureLoader().load(
        'https://threejs.org/examples/textures/758px-Canestra_di_frutta_(Caravaggio).jpg'
    );
    const pictureMaterial = new THREE.MeshStandardMaterial({ 
        map: texture,
        roughness: 0.9
    });
    const picture = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 1.4),
        pictureMaterial
    );
    picture.position.set(-5, 4, -9.83);
    scene.add(picture);
}

// Загрузка готовых моделей
function loadReadyModels() {
    // 1. Модель робота
    loader.load(
        'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
        function(gltf) {
            const robot = gltf.scene;
            robot.position.set(-9, 0, -5);
            robot.scale.set(0.8, 0.8, 0.8);
            robot.rotation.y = Math.PI / 2;
            
            robot.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(robot);
        },
        undefined,
        function(error) {
            console.error('Error loading robot model:', error);
        }
    );
    // 2. Модель камеры
    loader.load(
        'https://threejs.org/examples/models/gltf/steampunk_camera.glb',
        function(gltf) {
            const cameraModel = gltf.scene;
            cameraModel.position.set(8.5, 0.85, 4);
            cameraModel.rotation.y = Math.PI * 1.25;
            
            cameraModel.traverse(function(child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(cameraModel);
        },
        undefined,
        function(error) {
            console.error('Error loading cameraModel model:', error);
        }
    );
}

// Обработка изменения размера окна
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Обработка клавиатуры
function onKeyDown(event) {
    const moveSpeed = 0.3;
    
    // Получаем направление камеры
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0; // Игнорируем вертикальную составляющую
    forward.normalize();
    
    // Вектор вправо (перпендикулярно forward и up)
    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    
    // Вектор движения
    const moveVector = new THREE.Vector3(0, 0, 0);
    
    switch(event.key.toLowerCase()) {
        case 'w':
            // Движение вперед
            moveVector.add(forward.clone().multiplyScalar(moveSpeed));
            break;
        case 's':
            // Движение назад
            moveVector.add(forward.clone().multiplyScalar(-moveSpeed));
            break;
        case 'a':
            // Движение влево
            moveVector.add(right.clone().multiplyScalar(-moveSpeed));
            break;
        case 'd':
            // Движение вправо
            moveVector.add(right.clone().multiplyScalar(moveSpeed));
            break;
        case ' ':
            // Вверх
            camera.position.y += moveSpeed;
            controls.target.y += moveSpeed;
            break;
        case 'shift':
            // Вниз
            camera.position.y -= moveSpeed;
            controls.target.y -= moveSpeed;
            break;
    }
    
    // Двигаем и камеру, и ее цель (target)
    if (moveVector.length() > 0) {
        camera.position.add(moveVector);
        controls.target.add(moveVector);
    }
    
    // Обновляем controls
    controls.update();
}

// Анимация
function animate() {
    requestAnimationFrame(animate);
    
    // Вращение книги
    if(scene.children.length > 0) {
        const books = scene.children.filter(child => 
            child.type === 'Group' && child.children.some(c => c.material && Array.isArray(c.material))
        );
        if(books.length > 0) {
            books[0].rotation.y += 0.01;
        }
    }

    // Мерцание света лампы
    if(lampLight) {
        lampLight.intensity = 0.8 + Math.sin(Date.now() * 0.005) * 0.2;
    }

    // Плавное изменение интенсивности света из окна (имитация облаков)
    if(windowLight) {
        windowLight.intensity = 0.7 + Math.sin(Date.now() * 0.002) * 0.1;
    }

    controls.update();
    renderer.render(scene, camera);
}

// Функция для управления верхним светом
function toggleUpLight() {
    const enabled1 = upLight.intensity > 0;
    upLight.intensity = enabled1 ? 0 : 0.8;
    const enabled2 = ambientUpLight.intensity > 0;
    ambientUpLight.intensity = enabled2 ? 0 : 0.4;
    // Обновляем кнопку освещения
    document.getElementById('upLightBtn').textContent = `Верхний свет: ${enabled1 ? 'Выкл' : 'Вкл'}`;
}

// Функция для управления светом светильника
function toggleLampLight() {
    if(lampLight) {
        lampLight.visible = !lampLight.visible;
        document.getElementById('lampLightBtn').textContent = 
            `Светильник: ${lampLight.visible ? 'Вкл' : 'Выкл'}`;
    }
}

// Функция для управления светом из окна
function toggleWindowLight() {
    if(windowLight) {
        windowLight.visible = !windowLight.visible;
        document.getElementById('windowLightBtn').textContent = 
            `Свет из окна: ${windowLight.visible ? 'Вкл' : 'Выкл'}`;
    }
}

function changeTexture() {
    textures.currentWood = (textures.currentWood + 1) % textures.wood.length;
    const textureLoader = new THREE.TextureLoader();
    const newTexture = textureLoader.load(textures.wood[textures.currentWood]);
    newTexture.wrapS = newTexture.wrapT = THREE.RepeatWrapping;
    newTexture.repeat.set(2, 1);
    
    // Обновляем текстуру только стола
    if(desk) {
        desk.traverse(function(child) {
            if(child.isMesh && child.material) {
                if(child.material.map) {
                    child.material.map = newTexture;
                    child.material.needsUpdate = true;
                }
            }
        });
    }
}

function resetCamera() {
    camera.position.set(5, 3, 5);
    camera.lookAt(0, 1.5, -2);
    controls.target.set(0, 1.5, -2);
    controls.update();
}

function toggleWireframe() {
    wireframeEnabled = !wireframeEnabled;
    scene.traverse(function(child) {
        if(child.isMesh) {
            if(Array.isArray(child.material)) {
                child.material.forEach(mat => mat.wireframe = wireframeEnabled);
            } else {
                child.material.wireframe = wireframeEnabled;
            }
        }
    });
    
    document.getElementById('wireframeBtn').textContent = 
        `Каркас: ${wireframeEnabled ? 'Вкл' : 'Выкл'}`;
}

// Инициализация и запуск
init();
animate();