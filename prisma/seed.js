/**
 * Seed script for TCM Knowledge Platform
 * Run with: node --experimental-sqlite prisma/seed.js
 * Or: npx tsx prisma/seed.ts (if tsx is installed)
 */
const { DatabaseSync } = require("node:sqlite");
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");

const db = new DatabaseSync("dev.db");

function cuid() {
  return "c" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

async function main() {
  // Clear existing data
  db.exec("DELETE FROM Purchase");
  db.exec("DELETE FROM Chapter");
  db.exec("DELETE FROM Article");
  db.exec("DELETE FROM Course");
  db.exec("DELETE FROM \"Column\"");
  db.exec("DELETE FROM User");

  // Create admin user
  const adminId = cuid();
  const adminPass = await bcrypt.hash("admin123", 10);
  db.prepare("INSERT INTO User (id,email,name,password,role,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
    .run(adminId, "admin@qihuang.academy", "管理员", adminPass, "ADMIN");

  // Create demo user
  const demoId = cuid();
  const demoPass = await bcrypt.hash("demo123", 10);
  db.prepare("INSERT INTO User (id,email,name,password,role,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
    .run(demoId, "demo@qihuang.academy", "李同学", demoPass, "USER");

  console.log("Users created: admin@qihuang.academy / admin123, demo@qihuang.academy / demo123");

  // Create courses
  const courses = [
    { title: "中医基础理论入门", subtitle: "零基础系统学习中医核心理论", desc: "本课程从中医学的基本概念出发，系统讲解阴阳五行、藏象、气血津液等核心理论，适合中医初学者。", price: 199, originalPrice: 299, teacher: "张明远教授", teacherBio: "北京中医药大学教授，从事中医教育30年", category: "theory", chapters: 8 },
    { title: "针灸学实战课程", subtitle: "从经络穴位到临床实操", desc: "系统学习十二经脉、奇经八脉、腧穴定位与针刺手法，结合临床案例实操演示。", price: 299, originalPrice: 399, teacher: "王秀云主任医师", teacherBio: "省级中医院针灸科主任，临床经验丰富", category: "acupuncture", chapters: 10 },
    { title: "中药方剂学精讲", subtitle: "常用中药与经典方剂详解", desc: "讲解200余味常用中药的性味归经、功效主治，以及100首经典方剂的组方原理与临证加减。", price: 259, originalPrice: 359, teacher: "陈本草教授", teacherBio: "中药学博士，方剂学权威专家", category: "herbs", chapters: 8 },
    { title: "中医诊断学：望闻问切", subtitle: "四诊合参，精准辨证", desc: "系统学习望诊、闻诊、问诊、切诊四诊方法，掌握八纲辨证、脏腑辨证等辨证体系。", price: 229, originalPrice: 329, teacher: "刘诊石教授", teacherBio: "中医诊断学学科带头人", category: "diagnosis", chapters: 6 },
    { title: "日常中医养生指南", subtitle: "药食同源，起居有常", desc: "从饮食、起居、运动、情志四个方面，介绍日常中医养生方法，适合全家学习。", price: 0, teacher: "赵养生医师", teacherBio: "中医养生专家，健康栏目主讲人", category: "wellness", chapters: 5 },
    { title: "伤寒论经典条文解读", subtitle: "逐条精讲《伤寒论》398条", desc: "逐条解读《伤寒论》原文，分析六经辨证体系，讲解经方临证应用。", price: 349, originalPrice: 499, teacher: "张明远教授", teacherBio: "北京中医药大学教授，伤寒论研究专家", category: "theory", chapters: 12 },
  ];

  for (const c of courses) {
    const id = cuid();
    db.prepare(`INSERT INTO Course (id,title,subtitle,description,coverImage,price,originalPrice,teacher,teacherBio,category,tags,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,NULL,1,?,datetime('now'),datetime('now'))`)
      .run(id, c.title, c.subtitle, c.desc, null, c.price, c.originalPrice || null, c.teacher, c.teacherBio, c.category, 0);

    // Create chapters
    for (let i = 0; i < c.chapters; i++) {
      const chId = cuid();
      db.prepare("INSERT INTO Chapter (id,courseId,title,description,videoUrl,duration,isFree,sortOrder,createdAt) VALUES (?,?,?,?,?,?,?,?,?,datetime('now'))")
        .run(chId, id, `第${["一","二","三","四","五","六","七","八","九","十","十一","十二"][i]}讲 ${["概述","基础理论","核心概念","实操演示","案例分析","进阶技巧","临床应用","总结复习","拓展内容","实战演练","经典解读","综合提升"][i] || "内容"}`, null, "", 45, i === 0 ? 1 : 0, i);
    }
    console.log(`Course created: ${c.title} (${c.chapters} chapters)`);
  }

  // Create columns
  const columns = [
    { title: "本草纲目趣味解读", subtitle: "用现代视角重新认识中药", desc: "以通俗易懂的方式解读《本草纲目》中的常用中药，每味药配以趣味故事和实用知识。", price: 99, author: "陈本草教授", category: "herbs", articles: 4 },
    { title: "经络穴位图解手册", subtitle: "图文并茂，一穴一图", desc: "系统介绍人体经络走向和常用穴位定位，配以详细图解，适合针灸学习者和爱好者。", price: 129, originalPrice: 199, author: "王秀云主任医师", category: "acupuncture", articles: 4 },
    { title: "四季养生药膳指南", subtitle: "顺应四时，药食同补", desc: "按春夏秋冬四季，介绍应季养生药膳食谱，讲解食材搭配与功效。", price: 0, author: "赵养生医师", category: "wellness", articles: 3 },
    { title: "中医临证医案精选", subtitle: "真实案例，辨证思路", desc: "精选各类中医临证医案，详细记录辨证思路、处方用药及疗效分析。", price: 159, author: "刘诊石教授", category: "diagnosis", articles: 2 },
  ];

  for (const col of columns) {
    const id = cuid();
    db.prepare(`INSERT INTO "Column" (id,title,subtitle,description,coverImage,price,originalPrice,author,authorBio,category,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?,datetime('now'),datetime('now'))`)
      .run(id, col.title, col.subtitle, col.desc, null, col.price, col.originalPrice || null, col.author, null, col.category, 0);

    const articleTitles = {
      4: ["人参：百草之王的传奇", "黄芪：补气之长", "当归：妇科圣药", "金银花：清热解毒第一花"],
      3: ["春升补肝：菊花枸杞茶", "夏清养心：莲子百合粥", "冬藏补肾：黑芝麻核桃糊"],
      2: ["感冒发热医案：麻黄汤证", "脾胃虚寒医案：理中汤证"],
    };
    const titles = articleTitles[col.articles] || articleTitles[4];
    for (let i = 0; i < col.articles; i++) {
      const aId = cuid();
      const content = `<h2>引言</h2><p>${titles[i]}是中医临床中非常重要的内容。本文将从多个角度进行详细解读。</p><h2>正文</h2><p>中医认为，人体是一个有机的整体，各个脏腑器官之间相互联系、相互影响。在学习中医的过程中，我们需要建立整体观念，理解阴阳五行的基本理论。</p><blockquote>医者意也，善于用意，即为良医。</blockquote><p>通过系统学习和实践，我们可以逐步掌握中医的精髓，为临床应用打下坚实基础。</p>`;
      db.prepare("INSERT INTO Article (id,columnId,title,summary,content,isFree,sortOrder,createdAt) VALUES (?,?,?,?,?,?,?,?,datetime('now'))")
        .run(aId, id, titles[i], `${titles[i]}——深入浅出，带你领略中医智慧`, content, i === 0 ? 1 : 0, i);
    }
    console.log(`Column created: ${col.title} (${col.articles} articles)`);
  }

  console.log("\nSeed completed successfully!");
}

main().catch(console.error);
