import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const dbPath = process.env.SQLITE_PATH || "dev.db";
const db = new DatabaseSync(dbPath);

function cuid() {
  return "c" + randomUUID().replace(/-/g, "").slice(0, 24);
}

async function main() {
  // Drop and recreate all tables with new schema (includes *En fields)
  db.exec("DROP TABLE IF EXISTS Purchase");
  db.exec("DROP TABLE IF EXISTS Progress");
  db.exec("DROP TABLE IF EXISTS Comment");
  db.exec("DROP TABLE IF EXISTS Bookmark");
  db.exec("DROP TABLE IF EXISTS Chapter");
  db.exec("DROP TABLE IF EXISTS Article");
  db.exec("DROP TABLE IF EXISTS Course");
  db.exec("DROP TABLE IF EXISTS \"Column\"");
  db.exec("DROP TABLE IF EXISTS User");

  db.exec(`CREATE TABLE User (
    id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, password TEXT, role TEXT DEFAULT 'USER', createdAt TEXT
  )`);

  db.exec(`CREATE TABLE Course (
    id TEXT PRIMARY KEY, title TEXT, titleEn TEXT, subtitle TEXT, subtitleEn TEXT,
    description TEXT, descriptionEn TEXT, coverImage TEXT,
    price REAL DEFAULT 0, originalPrice REAL,
    teacher TEXT, teacherEn TEXT, teacherBio TEXT, teacherBioEn TEXT,
    category TEXT DEFAULT 'general', tags TEXT, isPublished INTEGER DEFAULT 1,
    sortOrder INTEGER DEFAULT 0, createdAt TEXT, updatedAt TEXT
  )`);

  db.exec(`CREATE TABLE Chapter (
    id TEXT PRIMARY KEY, courseId TEXT, title TEXT, titleEn TEXT,
    description TEXT, descriptionEn TEXT, videoUrl TEXT,
    duration INTEGER DEFAULT 0, isFree INTEGER DEFAULT 0,
    sortOrder INTEGER DEFAULT 0, createdAt TEXT,
    FOREIGN KEY (courseId) REFERENCES Course(id) ON DELETE CASCADE
  )`);

  db.exec(`CREATE TABLE "Column" (
    id TEXT PRIMARY KEY, title TEXT, titleEn TEXT, subtitle TEXT, subtitleEn TEXT,
    description TEXT, descriptionEn TEXT, coverImage TEXT,
    price REAL DEFAULT 0, originalPrice REAL,
    author TEXT, authorEn TEXT, authorBio TEXT, authorBioEn TEXT,
    category TEXT DEFAULT 'general', isPublished INTEGER DEFAULT 1,
    sortOrder INTEGER DEFAULT 0, createdAt TEXT, updatedAt TEXT
  )`);

  db.exec(`CREATE TABLE Article (
    id TEXT PRIMARY KEY, columnId TEXT, title TEXT, titleEn TEXT,
    summary TEXT, summaryEn TEXT, excerpt TEXT, excerptEn TEXT,
    content TEXT, contentEn TEXT, isFree INTEGER DEFAULT 0,
    sortOrder INTEGER DEFAULT 0, createdAt TEXT,
    FOREIGN KEY (columnId) REFERENCES "Column"(id) ON DELETE CASCADE
  )`);

  db.exec(`CREATE TABLE Purchase (
    id TEXT PRIMARY KEY, userId TEXT, contentType TEXT, contentId TEXT,
    price REAL, createdAt TEXT,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
  )`);
  db.exec("CREATE UNIQUE INDEX idx_purchase_unique ON Purchase(userId, contentType, contentId)");

  db.exec(`CREATE TABLE Progress (
    id TEXT PRIMARY KEY, userId TEXT, chapterId TEXT,
    completed INTEGER DEFAULT 0, watchedSeconds INTEGER DEFAULT 0, updatedAt TEXT,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
  )`);
  db.exec("CREATE UNIQUE INDEX idx_progress_unique ON Progress(userId, chapterId)");

  db.exec(`CREATE TABLE Comment (
    id TEXT PRIMARY KEY, userId TEXT, targetType TEXT, targetId TEXT,
    content TEXT, rating INTEGER DEFAULT 0, createdAt TEXT,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
  )`);

  db.exec(`CREATE TABLE Bookmark (
    id TEXT PRIMARY KEY, userId TEXT, targetType TEXT, targetId TEXT, createdAt TEXT,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
  )`);
  db.exec("CREATE UNIQUE INDEX idx_bookmark_unique ON Bookmark(userId, targetType, targetId)");

  // ===== Users =====
  const adminPw = await bcrypt.hash("admin123", 10);
  const adminId = cuid();
  db.prepare("INSERT INTO User (id,email,name,password,role,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
    .run(adminId, "admin@qihuang.academy", "Admin", adminPw, "ADMIN");
  const userPw = await bcrypt.hash("demo123", 10);
  const userId = cuid();
  db.prepare("INSERT INTO User (id,email,name,password,role,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
    .run(userId, "demo@qihuang.academy", "Li Tongxue", userPw, "USER");
  console.log("Users created");

  // ===== Courses (bilingual) =====
  const courses = [
    {
      id: cuid(), title: "中医基础理论入门", titleEn: "Introduction to TCM Fundamental Theory",
      subtitle: "零基础系统学习中医理论体系", subtitleEn: "Systematic TCM theory for absolute beginners",
      desc: "本课程从阴阳五行、脏腑经络、气血津液等核心概念出发，系统讲解中医基础理论，适合零基础学员入门。课程由北京中医药大学张教授主讲，深入浅出，通俗易懂。",
      descEn: "Starting from core concepts of Yin-Yang, Five Elements, Zang-Fu organs, and meridians, this course systematically explains TCM fundamental theory. Ideal for beginners with no prior knowledge. Taught by Prof. Zhang from Beijing University of Chinese Medicine.",
      price: 199, orig: 299, teacher: "张明远教授", teacherEn: "Prof. Zhang Mingyuan",
      tbio: "北京中医药大学教授，从事中医教学30年", tbioEn: "Professor at Beijing University of Chinese Medicine, 30 years of teaching experience",
      cat: "theory",
      ch: [
        { t: "第一讲 中医学概述", tEn: "Lesson 1: Overview of TCM", d: 35, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 阴阳学说", tEn: "Lesson 2: Yin-Yang Theory", d: 42, free: false, v: "" },
        { t: "第三讲 五行学说", tEn: "Lesson 3: Five Elements Theory", d: 38, free: false, v: "" },
        { t: "第四讲 藏象学说（上）", tEn: "Lesson 4: Zang-Fu Theory (Part 1)", d: 45, free: false, v: "" },
        { t: "第五讲 藏象学说（下）", tEn: "Lesson 5: Zang-Fu Theory (Part 2)", d: 40, free: false, v: "" },
        { t: "第六讲 气血津液", tEn: "Lesson 6: Qi, Blood and Body Fluids", d: 36, free: false, v: "" },
      ],
    },
    {
      id: cuid(), title: "针灸学实战课程", titleEn: "Practical Acupuncture Course",
      subtitle: "从经络穴位到临床实操", subtitleEn: "From meridians and acupoints to clinical practice",
      desc: "系统学习十二经脉、奇经八脉的走向与穴位定位，掌握常见病症的针灸治疗方案。包含实操演示，帮助学员快速上手。",
      descEn: "Systematically study the pathways of the twelve regular meridians and eight extraordinary vessels, locate acupoints, and master acupuncture treatment protocols for common conditions. Includes hands-on demonstrations.",
      price: 299, orig: 499, teacher: "王秀云主任医师", teacherEn: "Dr. Wang Xiuyun",
      tbio: "中国中医科学院广安门医院针灸科主任", tbioEn: "Director of Acupuncture Dept., Guang'anmen Hospital, China Academy of Chinese Medical Sciences",
      cat: "acupuncture",
      ch: [
        { t: "第一讲 经络总论", tEn: "Lesson 1: Overview of Meridians", d: 40, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 手太阴肺经", tEn: "Lesson 2: Lung Meridian (Hand-Taiyin)", d: 35, free: false, v: "" },
        { t: "第三讲 足阳明胃经", tEn: "Lesson 3: Stomach Meridian (Foot-Yangming)", d: 45, free: false, v: "" },
        { t: "第四讲 穴位定位法", tEn: "Lesson 4: Acupoint Location Methods", d: 50, free: false, v: "" },
        { t: "第五讲 针刺手法实操", tEn: "Lesson 5: Needling Techniques in Practice", d: 55, free: false, v: "" },
      ],
    },
    {
      id: cuid(), title: "中药方剂学精讲", titleEn: "Chinese Herbal Medicine & Formulas",
      subtitle: "百味中药，经典方剂逐一解读", subtitleEn: "Detailed analysis of 100+ herbs and 30 classic formulas",
      desc: "从《本草纲目》到《伤寒论》经典方剂，系统学习中药性味归经、方剂配伍规律。课程精选100余味常用中药，30首经典方剂。",
      descEn: "From Bencao Gangmu to classic formulas of Shanghan Lun, systematically study the properties, flavors, and meridian affinities of Chinese herbs, plus the principles of formula composition. Covers 100+ commonly used herbs and 30 classic formulas.",
      price: 259, orig: 0, teacher: "陈本草教授", teacherEn: "Prof. Chen Caobao",
      tbio: "成都中医药大学方剂学教研室主任", tbioEn: "Head of Formula Studies, Chengdu University of TCM",
      cat: "herbs",
      ch: [
        { t: "第一讲 中药总论", tEn: "Lesson 1: Introduction to Chinese Materia Medica", d: 38, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 解表药", tEn: "Lesson 2: Exterior-Releasing Herbs", d: 42, free: false, v: "" },
        { t: "第三讲 清热药", tEn: "Lesson 3: Heat-Clearing Herbs", d: 45, free: false, v: "" },
        { t: "第四讲 补益药", tEn: "Lesson 4: Tonifying Herbs", d: 50, free: false, v: "" },
        { t: "第五讲 麻黄汤方解", tEn: "Lesson 5: Mahuang Tang (Ephedra Decoction) Analysis", d: 35, free: false, v: "" },
        { t: "第六讲 桂枝汤方解", tEn: "Lesson 6: Guizhi Tang (Cinnamon Twig Decoction) Analysis", d: 38, free: false, v: "" },
      ],
    },
    {
      id: cuid(), title: "中医诊断学：望闻问切", titleEn: "TCM Diagnostics: The Four Examinations",
      subtitle: "四诊合参，精准辨证", subtitleEn: "Four examinations combined for precise pattern differentiation",
      desc: "系统学习望诊、闻诊、问诊、切诊四大诊断方法，掌握八纲辨证、脏腑辨证等核心辨证体系，培养临床诊断思维。",
      descEn: "Systematically study the four diagnostic methods — inspection, auscultation/olfaction, inquiry, and palpation — and master the Eight Principles and Zang-Fu pattern differentiation systems to develop clinical diagnostic thinking.",
      price: 229, orig: 329, teacher: "刘诊石教授", teacherEn: "Prof. Liu Zhenshi",
      tbio: "上海中医药大学诊断学教研室教授", tbioEn: "Professor of Diagnostics, Shanghai University of TCM",
      cat: "diagnosis",
      ch: [
        { t: "第一讲 望诊（舌诊）", tEn: "Lesson 1: Inspection (Tongue Diagnosis)", d: 45, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 闻诊与问诊", tEn: "Lesson 2: Auscultation & Inquiry", d: 38, free: false, v: "" },
        { t: "第三讲 切诊（脉诊）", tEn: "Lesson 3: Palpation (Pulse Diagnosis)", d: 50, free: false, v: "" },
        { t: "第四讲 八纲辨证", tEn: "Lesson 4: Eight Principles Differentiation", d: 42, free: false, v: "" },
      ],
    },
    {
      id: cuid(), title: "日常中医养生指南", titleEn: "Everyday TCM Wellness Guide",
      subtitle: "药食同源，顺应四时", subtitleEn: "Food as medicine, living in harmony with the seasons",
      desc: "从饮食起居、运动锻炼、情志调摄等方面，讲述中医养生智慧。适合所有关注健康的海外华人及中医爱好者。",
      descEn: "Covering diet, lifestyle, exercise, and emotional regulation, this course shares TCM wellness wisdom. Suitable for anyone interested in health and natural living.",
      price: 0, orig: 0, teacher: "赵养生医师", teacherEn: "Dr. Zhao Yangsheng",
      tbio: "广东省中医院治未病中心主治医师", tbioEn: "Attending physician, Preventive Medicine Center, Guangdong Provincial Hospital of TCM",
      cat: "wellness",
      ch: [
        { t: "第一讲 顺时养生", tEn: "Lesson 1: Seasonal Wellness", d: 30, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 饮食养生", tEn: "Lesson 2: Dietary Wellness", d: 35, free: true, v: "" },
        { t: "第三讲 运动养生", tEn: "Lesson 3: Exercise for Wellness", d: 28, free: true, v: "" },
        { t: "第四讲 情志养生", tEn: "Lesson 4: Emotional Wellness", d: 32, free: true, v: "" },
      ],
    },
    {
      id: cuid(), title: "伤寒论经典条文解读", titleEn: "Shanghan Lun: Classic Text Interpretation",
      subtitle: "逐条精读《伤寒杂病论》", subtitleEn: "Line-by-line reading of the Treatise on Cold Damage",
      desc: "选取《伤寒论》核心条文，逐条解读张仲景辨证论治思想，理解经方运用的精髓所在。",
      descEn: "Selecting core passages from the Shanghan Lun, this course interprets Zhang Zhongjing's pattern differentiation and treatment philosophy, revealing the essence of classical formula application.",
      price: 349, orig: 499, teacher: "张明远教授", teacherEn: "Prof. Zhang Mingyuan",
      tbio: "北京中医药大学教授，伤寒论研究专家", tbioEn: "Professor at Beijing University of Chinese Medicine, Shanghan Lun specialist",
      cat: "theory",
      ch: [
        { t: "第一讲 太阳病篇（上）", tEn: "Lesson 1: Taiyang Disease (Part 1)", d: 55, free: true, v: "https://www.w3schools.com/html/mov_bbb.mp4" },
        { t: "第二讲 太阳病篇（下）", tEn: "Lesson 2: Taiyang Disease (Part 2)", d: 50, free: false, v: "" },
        { t: "第三讲 阳明病篇", tEn: "Lesson 3: Yangming Disease", d: 48, free: false, v: "" },
        { t: "第四讲 少阳病篇", tEn: "Lesson 4: Shaoyang Disease", d: 42, free: false, v: "" },
        { t: "第五讲 三阴病篇", tEn: "Lesson 5: Three Yin Diseases", d: 52, free: false, v: "" },
      ],
    },
  ];

  const cs = db.prepare(`INSERT INTO Course (id,title,titleEn,subtitle,subtitleEn,description,descriptionEn,coverImage,price,originalPrice,teacher,teacherEn,teacherBio,teacherBioEn,category,tags,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,NULL,?,?,?,?,?,?,?,NULL,1,?,datetime('now'),datetime('now'))`);
  const chs = db.prepare(`INSERT INTO Chapter (id,courseId,title,titleEn,description,descriptionEn,videoUrl,duration,isFree,sortOrder,createdAt) VALUES (?,?,?,?,NULL,NULL,?,?,?,?,datetime('now'))`);
  courses.forEach((c, i) => {
    cs.run(c.id, c.title, c.titleEn, c.subtitle, c.subtitleEn, c.desc, c.descEn, c.price, c.orig || null, c.teacher, c.teacherEn, c.tbio, c.tbioEn, c.cat, i);
    c.ch.forEach((ch, ci) => chs.run(cuid(), c.id, ch.t, ch.tEn, ch.v, ch.d, ch.free ? 1 : 0, ci));
  });
  console.log("Courses created: " + courses.length);

  // ===== Columns (bilingual) =====
  const cols = [
    {
      id: cuid(), title: "本草纲目趣味解读", titleEn: "Bencao Gangmu: Stories Behind the Herbs",
      subtitle: "逐味解读中药背后的故事", subtitleEn: "Fascinating stories behind common Chinese herbs",
      desc: "以通俗易懂的语言，解读《本草纲目》中常用中药的性味功效、配伍禁忌和有趣典故，让中药学习不再枯燥。",
      descEn: "In plain language, this column explores the properties, functions, combination contraindications, and fascinating legends of common herbs from the Bencao Gangmu, making herb study engaging and accessible.",
      price: 99, orig: 149, author: "陈本草教授", authorEn: "Prof. Chen Caobao",
      abio: "成都中医药大学方剂学教研室主任", abioEn: "Head of Formula Studies, Chengdu University of TCM",
      cat: "herbs",
      arts: [
        {
          t: "人参：百草之王的传奇", tEn: "Ginseng: The King of All Herbs",
          s: "从神农尝百草到现代研究，解读人参的神奇功效", sEn: "From Shennong tasting herbs to modern research, exploring the miraculous effects of ginseng",
          free: true,
          c: `<p>人参，被誉为"百草之王"，在中医药史上占据着举足轻重的地位。早在《神农本草经》中，人参就被列为上品。</p><h2>人参的性味归经</h2><p>人参味甘、微苦，性微温，归脾、肺、心、肾经。具有大补元气、补脾益肺、生津安神的功效。</p><h2>配伍禁忌</h2><p>人参反藜芦，畏五灵脂，恶皂荚。服用人参期间，不宜饮茶、吃萝卜。</p><blockquote>"人参味甘，大补元气，止渴生津，调营养卫。" ——《药性赋》</blockquote><p>现代研究表明，人参含有多种人参皂苷，具有抗疲劳、增强免疫力等作用。</p>`,
          cEn: `<p>Ginseng, known as the "King of All Herbs," holds a paramount position in the history of Chinese medicine. As early as the Shennong Bencao Jing, ginseng was classified as a superior herb.</p><h2>Properties and Meridian Affinities</h2><p>Ginseng is sweet and slightly bitter in flavor, slightly warm in nature, and enters the Spleen, Lung, Heart, and Kidney meridians. It powerfully tonifies the original Qi, strengthens the Spleen and benefits the Lungs, generates fluids and calms the spirit.</p><h2>Combination Contraindications</h2><p>Ginseng is incompatible with Veratrum (Lilu), antagonized by Faeces Trogopterorum (Wulingzhi), and disliked by Gleditsia (Zaojiao). Avoid tea and radish while taking ginseng.</p><blockquote>"Ginseng is sweet, greatly tonifies the original Qi, stops thirst and generates fluids, regulates nutrition and protects the exterior." — Yao Xing Fu</blockquote><p>Modern research shows that ginseng contains various ginsenosides with anti-fatigue and immune-enhancing effects.</p>`,
        },
        {
          t: "黄芪：补气之长", tEn: "Astragalus: The Premier Qi Tonic",
          s: "黄芪的补气功效与临床应用", sEn: "Astragalus's Qi-tonifying effects and clinical applications",
          free: false,
          c: `<p>黄芪，始载于《神农本草经》，列为上品。李时珍谓："耆，长也，黄耆色黄，为补药之长，故名。"</p><h2>功效主治</h2><p>黄芪味甘，性微温，归脾、肺经。功能补气升阳、固表止汗、利水消肿。</p><h2>经典方剂</h2><p>玉屏风散、补中益气汤、当归补血汤等名方均以黄芪为主药。</p>`,
          cEn: `<p>Astragalus (Huangqi) was first recorded in the Shennong Bencao Jing as a superior herb. Li Shizhen said: "Qi means 'elder' — Huangqi is yellow and is the chief of tonifying herbs, hence the name."</p><h2>Functions and Indications</h2><p>Astragalus is sweet in flavor, slightly warm in nature, and enters the Spleen and Lung meridians. It tonifies Qi, raises Yang, consolidates the exterior to stop sweating, and promotes urination to reduce edema.</p><h2>Classic Formulas</h2><p>Jade Windscreen Powder (Yupingfeng San), Buzhong Yiqi Tang, and Danggui Buxue Tang all feature Astragalus as the chief herb.</p>`,
        },
        {
          t: "当归：妇科圣药", tEn: "Dong Quai: The Sacred Herb for Women",
          s: "当归的补血活血功效详解", sEn: "Detailed explanation of Dong Quai's blood-nourishing and circulating properties",
          free: false,
          c: `<p>当归，素有"十方九归"之说。当归味甘辛，性温，归肝、心、脾经。</p><h2>补血圣药</h2><p>当归甘温质润，为补血之圣药。适用于血虚面色萎黄、眩晕心悸等症。</p><h2>活血调经</h2><p>当归既能补血，又能活血，为妇科调经之要药。</p>`,
          cEn: `<p>Dong Quai (Danggui) is so widely used that the saying goes "nine of ten formulas contain Danggui." It is sweet and acrid in flavor, warm in nature, and enters the Liver, Heart, and Spleen meridians.</p><h2>The Sacred Blood Tonic</h2><p>Dong Quai is sweet, warm, and moist — the sacred herb for tonifying blood. It is used for blood deficiency with sallow complexion, dizziness, and palpitations.</p><h2>Invigorating Blood and Regulating Menstruation</h2><p>Dong Quai both nourishes and invigorates blood, making it a key herb in gynecological formulas for regulating the menstrual cycle.</p>`,
        },
        {
          t: "金银花：清热解毒第一花", tEn: "Honeysuckle: The #1 Heat-Clearing Flower",
          s: "金银花的药性与日常应用", sEn: "Properties and everyday uses of honeysuckle",
          free: false,
          c: `<p>金银花，又名忍冬花，味甘，性寒，归肺、心、胃经。功能清热解毒、疏散风热。</p><p>常用方剂如银翘散、五味消毒饮等。日常可泡茶饮用。</p>`,
          cEn: `<p>Honeysuckle (Jinyinhua), also called Rendonghua, is sweet in flavor, cold in nature, and enters the Lung, Heart, and Stomach meridians. It clears heat, resolves toxicity, and disperses wind-heat.</p><p>Common formulas include Yin Qiao San and Wuwei Xiaodu Yin. In daily life, it can be brewed as tea.</p>`,
        },
      ],
    },
    {
      id: cuid(), title: "经络穴位图解手册", titleEn: "Illustrated Guide to Meridians & Acupoints",
      subtitle: "图文详解人体经络与穴位", subtitleEn: "Visual guide to the body's meridian pathways and acupoints",
      desc: "以图文并茂的方式，系统讲解十二正经与任督二脉的循行路线、常用穴位定位与主治功效。",
      descEn: "With rich illustrations, this column systematically explains the pathways of the twelve regular meridians and the Ren/Du vessels, plus the location and therapeutic indications of commonly used acupoints.",
      price: 129, orig: 0, author: "王秀云主任医师", authorEn: "Dr. Wang Xiuyun",
      abio: "中国中医科学院广安门医院针灸科主任", abioEn: "Director of Acupuncture Dept., Guang'anmen Hospital, China Academy of Chinese Medical Sciences",
      cat: "acupuncture",
      arts: [
        {
          t: "手太阴肺经：十一经脉之始", tEn: "Lung Meridian: The First of the Twelve Meridians",
          s: "肺经循行路线与常用穴位详解", sEn: "Pathway of the Lung Meridian and key acupoints",
          free: true,
          c: `<p>手太阴肺经起于中焦，下络大肠，还循胃口，上膈属肺。从肺系横出腋下，下循臑内。</p><h2>常用穴位</h2><p><strong>中府穴</strong>：肺之募穴，主治咳嗽、气喘、胸痛。</p><p><strong>尺泽穴</strong>：合穴，主治咳嗽、气喘、咯血。</p><p><strong>列缺穴</strong>：络穴，主治咳嗽、气喘、头痛。</p>`,
          cEn: `<p>The Lung Meridian of Hand-Taiyin originates in the middle jiao, connects downward to the large intestine, loops around the stomach, passes through the diaphragm, and enters the Lung. It emerges from the axilla and descends along the inner arm.</p><h2>Key Acupoints</h2><p><strong>Zhongfu (LU-1)</strong>: Front-Mu point of the Lung; treats cough, asthma, chest pain.</p><p><strong>Chize (LU-5)</strong>: He-Sea point; treats cough, asthma, hemoptysis.</p><p><strong>Lieque (LU-7)</strong>: Luo-Connecting point; treats cough, asthma, headache.</p>`,
        },
        {
          t: "足阳明胃经：多气多血之经", tEn: "Stomach Meridian: The Meridian of Abundant Qi and Blood",
          s: "胃经循行与面部美容穴位", sEn: "Stomach meridian pathway and facial beauty acupoints",
          free: false,
          c: `<p>足阳明胃经起于鼻翼旁，其循行路线最长，穴位最多，共45穴。</p><h2>常用穴位</h2><p><strong>四白穴</strong>：主治目赤痒痛、眼睑瞤动。</p><p><strong>足三里</strong>：保健要穴，主治胃痛、呕吐、腹胀。</p>`,
          cEn: `<p>The Stomach Meridian of Foot-Yangming begins beside the nostril. It has the longest pathway and the most acupoints — 45 in total.</p><h2>Key Acupoints</h2><p><strong>Sibai (ST-2)</strong>: Treats red and itchy eyes, eyelid twitching.</p><p><strong>Zusanli (ST-36)</strong>: The most important wellness point; treats stomachache, vomiting, abdominal distension.</p>`,
        },
        {
          t: "督脉：阳脉之海", tEn: "Governing Vessel: The Sea of Yang Meridians",
          s: "督脉循行与重要穴位", sEn: "Pathway of the Governing Vessel and key acupoints",
          free: false,
          c: `<p>督脉起于小腹内，下出于会阴部，向后行于脊柱的内部，上行巅顶。</p><h2>要穴</h2><p><strong>百会穴</strong>：主治头痛、眩晕、中风。</p><p><strong>大椎穴</strong>：诸阳之会，主治热病、感冒。</p>`,
          cEn: `<p>The Governing Vessel (Du Mai) originates in the lower abdomen, exits at the perineum, travels posteriorly within the spine, and ascends to the crown of the head.</p><h2>Key Acupoints</h2><p><strong>Baihui (GV-20)</strong>: Treats headache, dizziness, stroke.</p><p><strong>Dazhui (GV-14)</strong>: Meeting point of all Yang meridians; treats fever, colds.</p>`,
        },
      ],
    },
    {
      id: cuid(), title: "四季养生药膳指南", titleEn: "Seasonal TCM Diet Therapy Guide",
      subtitle: "顺时而食，药食同源", subtitleEn: "Eating with the seasons — food as medicine",
      desc: "根据春生、夏长、秋收、冬藏的自然规律，推荐应季药膳食疗方案，将中医养生融入日常生活。",
      descEn: "Following the natural rhythms of spring growth, summer flourishing, autumn harvest, and winter storage, this column provides seasonal food therapy recipes that integrate TCM wellness into daily life.",
      price: 0, orig: 0, author: "赵养生医师", authorEn: "Dr. Zhao Yangsheng",
      abio: "广东省中医院治未病中心主治医师", abioEn: "Attending physician, Preventive Medicine Center, Guangdong Provincial Hospital of TCM",
      cat: "wellness",
      arts: [
        {
          t: "春季养肝药膳三则", tEn: "Three Spring Recipes for Liver Health",
          s: "春天养肝护肝的食疗方案", sEn: "Dietary therapy for nourishing the Liver in spring",
          free: true,
          c: `<p>春属木，与肝相应。春季养生应以养肝为主。</p><h2>枸杞菊花茶</h2><p>枸杞子10g，菊花5g。养肝明目，清热疏风。</p><h2>菠菜猪肝汤</h2><p>菠菜200g，猪肝100g。补血养肝，明目润燥。</p><h2>山药薏米粥</h2><p>山药30g，薏米30g，粳米50g。健脾益气，祛湿养肝。</p>`,
          cEn: `<p>Spring corresponds to Wood and the Liver. Spring wellness should focus on nourishing the Liver.</p><h2>Goji & Chrysanthemum Tea</h2><p>Goji berries 10g, chrysanthemum 5g. Nourishes the Liver, brightens the eyes, clears heat and disperses wind.</p><h2>Spinach & Liver Soup</h2><p>Spinach 200g, pork liver 100g. Tonifies blood, nourishes the Liver, brightens eyes and moistens dryness.</p><h2>Yam & Coix Seed Porridge</h2><p>Chinese yam 30g, coix seed 30g, rice 50g. Strengthens the Spleen, benefits Qi, drains dampness and nourishes the Liver.</p>`,
        },
        {
          t: "夏季清心消暑食疗", tEn: "Summer Recipes for Clearing Heart Heat",
          s: "夏日清热解暑的药膳食谱", sEn: "Cooling food therapy recipes for summer",
          free: true,
          c: `<p>夏属火，与心相应。夏季养生应以清心消暑为主。</p><h2>绿豆百合汤</h2><p>绿豆50g，百合20g。清热解毒，消暑安神。</p><h2>酸梅汤</h2><p>乌梅30g，山楂20g，陈皮5g。生津止渴，消食化积。</p>`,
          cEn: `<p>Summer corresponds to Fire and the Heart. Summer wellness should focus on clearing Heart heat and relieving summer heat.</p><h2>Mung Bean & Lily Bulb Soup</h2><p>Mung beans 50g, lily bulb 20g. Clears heat, resolves toxicity, relieves summer heat and calms the spirit.</p><h2>Sour Plum Drink</h2><p>Smoked plum 30g, hawthorn 20g, tangerine peel 5g. Generates fluids, quenches thirst, aids digestion.</p>`,
        },
        {
          t: "秋季润肺养阴方案", tEn: "Autumn Plan: Moisturize the Lungs",
          s: "秋天润燥养肺的食疗指南", sEn: "Food therapy for moistening the Lungs in autumn",
          free: true,
          c: `<p>秋属金，与肺相应。秋燥伤肺，养生应以润肺养阴为主。</p><h2>银耳雪梨羹</h2><p>银耳10g，雪梨1个。滋阴润肺，生津止咳。</p><h2>莲藕排骨汤</h2><p>莲藕200g，排骨300g。养阴清热，润燥止渴。</p>`,
          cEn: `<p>Autumn corresponds to Metal and the Lungs. Autumn dryness injures the Lungs — wellness should focus on moistening the Lungs and nourishing Yin.</p><h2>Snow Fungus & Pear Soup</h2><p>Snow fungus 10g, snow pear 1. Nourishes Yin, moistens the Lungs, generates fluids and stops cough.</p><h2>Lotus Root & Pork Ribs Soup</h2><p>Lotus root 200g, pork ribs 300g. Nourishes Yin, clears heat, moistens dryness and quenches thirst.</p>`,
        },
        {
          t: "冬季温补肾阳药膳", tEn: "Winter Recipes for Warming Kidney Yang",
          s: "冬日温补养藏的食疗方案", sEn: "Warming and tonifying food therapy for winter",
          free: true,
          c: `<p>冬属水，与肾相应。冬季养生应以温补肾阳为主。</p><h2>当归生姜羊肉汤</h2><p>羊肉500g，当归15g，生姜30g。温中补血，散寒止痛。</p><h2>核桃枸杞粥</h2><p>核桃仁30g，枸杞15g。补肾益精，养肝明目。</p>`,
          cEn: `<p>Winter corresponds to Water and the Kidneys. Winter wellness should focus on warming and tonifying Kidney Yang.</p><h2>Dong Quai, Ginger & Lamb Soup</h2><p>Lamb 500g, Dong Quai 15g, ginger 30g. Warms the middle, tonifies blood, disperses cold and relieves pain.</p><h2>Walnut & Goji Porridge</h2><p>Walnuts 30g, goji berries 15g. Tonifies the Kidneys, benefits essence, nourishes the Liver and brightens the eyes.</p>`,
        },
      ],
    },
    {
      id: cuid(), title: "中医临证医案精选", titleEn: "Selected TCM Clinical Case Studies",
      subtitle: "真实病例，辨证施治实录", subtitleEn: "Real cases demonstrating pattern differentiation and treatment",
      desc: "精选各类中医临床验案，展现中医辨证论治的思路与方法，帮助学员建立临床思维。",
      descEn: "A curated selection of clinical cases demonstrating the TCM approach to pattern differentiation and treatment, helping students develop clinical reasoning skills.",
      price: 159, orig: 199, author: "刘诊石教授", authorEn: "Prof. Liu Zhenshi",
      abio: "上海中医药大学诊断学教研室教授", abioEn: "Professor of Diagnostics, Shanghai University of TCM",
      cat: "diagnosis",
      arts: [
        {
          t: "医案一：失眠三月余的辨证治疗", tEn: "Case 1: Treating Insomnia of Three Months",
          s: "从肝郁化火型失眠的辨证论治思路", sEn: "Pattern differentiation and treatment of Liver Qi stagnation transforming into Fire",
          free: true,
          c: `<p>患者，女，45岁，失眠三个月余。入睡困难，多梦易醒，伴心烦易怒。</p><h2>辨证分析</h2><p>舌质红苔薄黄，脉弦数。辨证为<strong>肝郁化火，扰动心神</strong>。治以疏肝泻火，宁心安神。</p><h2>处方</h2><p>龙胆泻肝汤加减：龙胆草6g、黄芩10g、栀子10g、柴胡10g、当归10g、白芍15g、茯神15g、酸枣仁20g、夜交藤30g。</p><p>服药七剂后，睡眠明显改善。续服十四剂后，诸症消失。</p>`,
          cEn: `<p>Patient: Female, 45 years old, insomnia for over three months. Difficulty falling asleep, frequent dreams and easy waking, accompanied by irritability and anger.</p><h2>Pattern Analysis</h2><p>Tongue: red body with thin yellow coat. Pulse: wiry and rapid. Pattern: <strong>Liver Qi stagnation transforming into Fire, disturbing the Heart-Spirit</strong>. Treatment principle: soothe the Liver, drain Fire, and calm the spirit.</p><h2>Prescription</h2><p>Modified Longdan Xiegan Tang: Gentiana 6g, Scutellaria 10g, Gardenia 10g, Bupleurum 10g, Dong Quai 10g, White Peony 15g, Poria cum Ligno 15g, Ziziphus semen 20g, Polygoni multiflori caulis 30g.</p><p>After 7 doses, sleep improved significantly. After 14 more doses, all symptoms resolved.</p>`,
        },
        {
          t: "医案二：慢性胃痛的温中健脾治法", tEn: "Case 2: Warming the Middle for Chronic Stomach Pain",
          s: "脾胃虚寒型胃痛的辨证与方药", sEn: "Pattern differentiation and formula for Spleen-Stomach deficiency-cold",
          free: false,
          c: `<p>患者，男，52岁，胃脘隐痛反复发作两年。疼痛喜温喜按，空腹痛甚。</p><h2>辨证</h2><p>舌淡苔白，脉沉细。辨证为<strong>脾胃虚寒</strong>。治以温中健脾。</p><h2>处方</h2><p>黄芪建中汤加减：黄芪30g、桂枝10g、白芍20g、炙甘草6g、生姜10g、大枣5枚、饴糖30g。</p>`,
          cEn: `<p>Patient: Male, 52 years old, recurrent dull stomach pain for two years. Pain is relieved by warmth and pressure, worse on an empty stomach.</p><h2>Pattern</h2><p>Tongue: pale with white coat. Pulse: deep and fine. Pattern: <strong>Spleen-Stomach deficiency-cold</strong>. Treatment principle: warm the middle and strengthen the Spleen.</p><h2>Prescription</h2><p>Modified Huangqi Jianzhong Tang: Astragalus 30g, Cinnamon twig 10g, White Peony 20g, Honey-fried Licorice 6g, Ginger 10g, Jujube 5 pieces, Maltose 30g.</p>`,
        },
      ],
    },
  ];

  const colS = db.prepare(`INSERT INTO "Column" (id,title,titleEn,subtitle,subtitleEn,description,descriptionEn,coverImage,price,originalPrice,author,authorEn,authorBio,authorBioEn,category,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,NULL,?,?,?,?,?,?,?,1,?,datetime('now'),datetime('now'))`);
  const artS = db.prepare(`INSERT INTO Article (id,columnId,title,titleEn,summary,summaryEn,excerpt,excerptEn,content,contentEn,isFree,sortOrder,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))`);
  cols.forEach((c, i) => {
    colS.run(c.id, c.title, c.titleEn, c.subtitle, c.subtitleEn, c.desc, c.descEn, c.price, c.orig || null, c.author, c.authorEn, c.abio, c.abioEn, c.cat, i);
    c.arts.forEach((a, ai) => artS.run(cuid(), c.id, a.t, a.tEn, a.s, a.sEn, null, null, a.c, a.cEn, a.free ? 1 : 0, ai));
  });
  console.log("Columns created: " + cols.length);

  // ===== Sample Purchase =====
  db.prepare("INSERT INTO Purchase (id,userId,contentType,contentId,price,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
    .run(cuid(), userId, "COURSE", courses[0].id, courses[0].price);
  console.log("Sample purchase created");

  console.log("\n=== Seed Complete ===");
  console.log("Admin: admin@qihuang.academy / admin123");
  console.log("User:  demo@qihuang.academy / demo123");
  db.close();
}

main().catch(console.error);
