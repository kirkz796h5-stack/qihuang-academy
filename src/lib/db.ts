import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

// SQLite path: defaults to ./dev.db (project root); override with SQLITE_PATH
// in production (e.g. SQLITE_PATH=/app/data/dev.db for Docker volume mounts).
const db = new DatabaseSync(process.env.SQLITE_PATH || "dev.db");

function cuid() {
  return "c" + randomUUID().replace(/-/g, "").slice(0, 24);
}

function bool(v: any): boolean { return v === 1 || v === true; }

// ===== Course =====
const course = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Course";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where) {
      if (opts.where.isPublished !== undefined) { conditions.push("isPublished = ?"); params.push(opts.where.isPublished ? 1 : 0); }
      if (opts.where.category) { conditions.push("category = ?"); params.push(opts.where.category); }
      // Support contains filters
      for (const field of ["title", "subtitle", "description", "teacher"]) {
        if (opts.where[field] && typeof opts.where[field] === "object" && opts.where[field].contains) {
          conditions.push(`${field} LIKE ?`);
          params.push(`%${opts.where[field].contains}%`);
        }
      }
      // Support OR conditions
      if (opts.where.OR && Array.isArray(opts.where.OR)) {
        const orConds: string[] = [];
        for (const cond of opts.where.OR) {
          for (const [k, v] of Object.entries(cond)) {
            if (typeof v === "object" && v.contains) {
              orConds.push(`${k} LIKE ?`);
              params.push(`%${v.contains}%`);
            } else if (typeof v === "string") {
              orConds.push(`${k} LIKE ?`);
              params.push(`%${v}%`);
            }
          }
        }
        if (orConds.length) conditions.push("(" + orConds.join(" OR ") + ")");
      }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    if (opts.orderBy) {
      const [field, dir] = Object.entries(opts.orderBy)[0];
      sql += ` ORDER BY ${field} ${dir}`;
    }
    if (opts.take) sql += ` LIMIT ${opts.take}`;
    const rows = db.prepare(sql).all(...params) as any[];
    const result = rows.map(r => ({ ...r, isPublished: bool(r.isPublished), originalPrice: r.originalPrice ?? null, subtitle: r.subtitle ?? null, coverImage: r.coverImage ?? null, tags: r.tags ?? null, teacherBio: r.teacherBio ?? null }));
    if (opts.include?._count?.chapters) {
      for (const c of result) {
        const count = db.prepare("SELECT COUNT(*) as cnt FROM Chapter WHERE courseId = ?").get(c.id) as any;
        (c as any)._count = { chapters: count.cnt };
      }
    }
    return result;
  },

  findUnique(opts: any) {
    const row = db.prepare("SELECT * FROM Course WHERE id = ?").get(opts.where.id) as any;
    if (!row) return null;
    const course = { ...row, isPublished: bool(row.isPublished), originalPrice: row.originalPrice ?? null, subtitle: row.subtitle ?? null, coverImage: row.coverImage ?? null, tags: row.tags ?? null, teacherBio: row.teacherBio ?? null };
    if (opts.include?.chapters) {
      const order = opts.include.chapters.orderBy ? Object.entries(opts.include.chapters.orderBy)[0] : ["sortOrder", "asc"];
      const chapters = db.prepare(`SELECT * FROM Chapter WHERE courseId = ? ORDER BY ${order[0]} ${order[1]}`).all(opts.where.id) as any[];
      (course as any).chapters = chapters.map(ch => ({ ...ch, isFree: bool(ch.isFree), description: ch.description ?? null }));
    }
    if (opts.select) {
      const result: any = {};
      for (const [key, val] of Object.entries(opts.select)) {
        if (val === true) (result as any)[key] = (course as any)[key];
      }
      if (opts.select._count?.chapters) {
        const count = db.prepare("SELECT COUNT(*) as cnt FROM Chapter WHERE courseId = ?").get(opts.where.id) as any;
        result._count = { chapters: count.cnt };
      }
      return result;
    }
    return course;
  },

  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare(`INSERT INTO Course (id,title,titleEn,subtitle,subtitleEn,description,descriptionEn,coverImage,price,originalPrice,teacher,teacherEn,teacherBio,teacherBioEn,category,tags,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,1,?,datetime('now'),datetime('now'))`)
      .run(id, d.title, d.titleEn||null, d.subtitle||null, d.subtitleEn||null, d.description, d.descriptionEn||null, d.coverImage||null, d.price||0, d.originalPrice||null, d.teacher, d.teacherEn||null, d.teacherBio||null, d.teacherBioEn||null, d.category||"general", d.sortOrder||0);
    return { id, ...d };
  },

  delete(opts: any) {
    db.prepare("DELETE FROM Course WHERE id = ?").run(opts.where.id);
    return { id: opts.where.id };
  },

  count(opts: any = {}) {
    if (opts.where?.isPublished !== undefined) {
      const r = db.prepare("SELECT COUNT(*) as cnt FROM Course WHERE isPublished = ?").get(opts.where.isPublished ? 1 : 0) as any;
      return r.cnt;
    }
    const r = db.prepare("SELECT COUNT(*) as cnt FROM Course").get() as any;
    return r.cnt;
  },
};

// ===== Column =====
const column = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Column";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where) {
      if (opts.where.isPublished !== undefined) { conditions.push("isPublished = ?"); params.push(opts.where.isPublished ? 1 : 0); }
      if (opts.where.category) { conditions.push("category = ?"); params.push(opts.where.category); }
      for (const field of ["title", "subtitle", "description", "author"]) {
        if (opts.where[field] && typeof opts.where[field] === "object" && opts.where[field].contains) {
          conditions.push(`${field} LIKE ?`);
          params.push(`%${opts.where[field].contains}%`);
        }
      }
      if (opts.where.OR && Array.isArray(opts.where.OR)) {
        const orConds: string[] = [];
        for (const cond of opts.where.OR) {
          for (const [k, v] of Object.entries(cond)) {
            if (typeof v === "object" && v.contains) {
              orConds.push(`${k} LIKE ?`);
              params.push(`%${v.contains}%`);
            } else if (typeof v === "string") {
              orConds.push(`${k} LIKE ?`);
              params.push(`%${v}%`);
            }
          }
        }
        if (orConds.length) conditions.push("(" + orConds.join(" OR ") + ")");
      }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    if (opts.take) sql += ` LIMIT ${opts.take}`;
    const rows = db.prepare(sql).all(...params) as any[];
    const result = rows.map(r => ({ ...r, isPublished: bool(r.isPublished), originalPrice: r.originalPrice ?? null, subtitle: r.subtitle ?? null, coverImage: r.coverImage ?? null, authorBio: r.authorBio ?? null }));
    if (opts.include?._count?.articles) {
      for (const c of result) {
        const count = db.prepare("SELECT COUNT(*) as cnt FROM Article WHERE columnId = ?").get(c.id) as any;
        (c as any)._count = { articles: count.cnt };
      }
    }
    return result;
  },

  findUnique(opts: any) {
    const row = db.prepare("SELECT * FROM Column WHERE id = ?").get(opts.where.id) as any;
    if (!row) return null;
    const col = { ...row, isPublished: bool(row.isPublished), originalPrice: row.originalPrice ?? null, subtitle: row.subtitle ?? null, coverImage: row.coverImage ?? null, authorBio: row.authorBio ?? null };
    if (opts.include?.articles) {
      const order = opts.include.articles.orderBy ? Object.entries(opts.include.articles.orderBy)[0] : ["sortOrder", "asc"];
      const articles = db.prepare(`SELECT * FROM Article WHERE columnId = ? ORDER BY ${order[0]} ${order[1]}`).all(opts.where.id) as any[];
      (col as any).articles = articles.map(a => ({ ...a, isFree: bool(a.isFree) }));
    }
    if (opts.select) {
      const result: any = {};
      for (const [key, val] of Object.entries(opts.select)) {
        if (val === true) (result as any)[key] = (col as any)[key];
      }
      if (opts.select._count?.articles) {
        const count = db.prepare("SELECT COUNT(*) as cnt FROM Article WHERE columnId = ?").get(opts.where.id) as any;
        result._count = { articles: count.cnt };
      }
      return result;
    }
    return col;
  },

  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare(`INSERT INTO "Column" (id,title,titleEn,subtitle,subtitleEn,description,descriptionEn,coverImage,price,originalPrice,author,authorEn,authorBio,authorBioEn,category,isPublished,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,datetime('now'),datetime('now'))`)
      .run(id, d.title, d.titleEn||null, d.subtitle||null, d.subtitleEn||null, d.description, d.descriptionEn||null, d.coverImage||null, d.price||0, d.originalPrice||null, d.author, d.authorEn||null, d.authorBio||null, d.authorBioEn||null, d.category||"general", d.sortOrder||0);
    return { id, ...d };
  },

  delete(opts: any) {
    db.prepare("DELETE FROM Column WHERE id = ?").run(opts.where.id);
    return { id: opts.where.id };
  },

  count(opts: any = {}) {
    const r = db.prepare("SELECT COUNT(*) as cnt FROM Column").get() as any;
    return r.cnt;
  },
};

// ===== User =====
const user = {
  findUnique(opts: any) {
    const where = opts.where;
    let row: any;
    if (where.email) row = db.prepare("SELECT * FROM User WHERE email = ?").get(where.email);
    else if (where.id) row = db.prepare("SELECT * FROM User WHERE id = ?").get(where.id);
    if (!row) return null;
    if (opts.select) {
      const result: any = {};
      for (const [key, val] of Object.entries(opts.select)) { if (val) result[key] = row[key]; }
      return result;
    }
    return row;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO User (id,email,name,password,role,createdAt) VALUES (?,?,?,?,?,datetime('now'))")
      .run(id, d.email, d.name, d.password, d.role || "USER");
    return { id, ...d };
  },
  count() {
    const r = db.prepare("SELECT COUNT(*) as cnt FROM User").get() as any;
    return r.cnt;
  },
};

// ===== Purchase =====
const purchase = {
  findUnique(opts: any) {
    const w = opts.where;
    let row: any;
    if (w.stripeSessionId) {
      row = db.prepare("SELECT * FROM Purchase WHERE stripeSessionId = ?").get(w.stripeSessionId);
    } else if (w.userId_contentType_contentId) {
      const c = w.userId_contentType_contentId;
      row = db.prepare("SELECT * FROM Purchase WHERE userId = ? AND contentType = ? AND contentId = ?").get(c.userId, c.contentType, c.contentId);
    }
    if (!row) return null;
    if (opts.select) {
      const result: any = {};
      for (const [key, val] of Object.entries(opts.select)) { if (val) result[key] = row[key]; }
      return result;
    }
    return row;
  },
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Purchase";
    const params: any[] = [];
    if (opts.where?.userId) { sql += " WHERE userId = ?"; params.push(opts.where.userId); }
    if (opts.where?.contentType) { sql += (params.length ? " AND" : " WHERE") + " contentType = ?"; params.push(opts.where.contentType); }
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    const rows = db.prepare(sql).all(...params) as any[];
    if (opts.select) {
      return rows.map(r => { const result: any = {}; for (const [key, val] of Object.entries(opts.select)) { if (val) result[key] = r[key]; } return result; });
    }
    return rows;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO Purchase (id,userId,contentType,contentId,price,stripeSessionId,createdAt) VALUES (?,?,?,?,?,?,datetime('now'))")
      .run(id, d.userId, d.contentType, d.contentId, d.price, d.stripeSessionId || null);
    return { id, ...d };
  },
};

// ===== Chapter =====
const chapter = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Chapter";
    const params: any[] = [];
    if (opts.where?.courseId) { sql += " WHERE courseId = ?"; params.push(opts.where.courseId); }
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    const rows = db.prepare(sql).all(...params) as any[];
    let result = rows.map(ch => ({ ...ch, isFree: bool(ch.isFree), description: ch.description ?? null }));
    if (opts.select) {
      result = result.map(r => {
        const out: any = {};
        for (const [k, v] of Object.entries(opts.select)) { if (v === true) out[k] = (r as any)[k]; }
        return out;
      });
    }
    return result;
  },
  findFirst(opts: any = {}) {
    let sql = "SELECT * FROM Chapter";
    const params: any[] = [];
    if (opts.where?.courseId) { sql += " WHERE courseId = ?"; params.push(opts.where.courseId); }
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    sql += " LIMIT 1";
    const row = db.prepare(sql).get(...params) as any;
    if (!row) return null;
    if (opts.select) { const result: any = {}; for (const [k,v] of Object.entries(opts.select)) { if (v) result[k] = row[k]; } return result; }
    return row;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO Chapter (id,courseId,title,titleEn,description,descriptionEn,videoUrl,duration,isFree,sortOrder,createdAt) VALUES (?,?,?,?,?,?,?, ?,?, ?,datetime('now'))")
      .run(id, d.courseId, d.title, d.titleEn||null, d.description||null, d.descriptionEn||null, d.videoUrl||"", d.duration||0, d.isFree?1:0, d.sortOrder||0);
    return { id, ...d };
  },
  delete(opts: any) {
    db.prepare("DELETE FROM Chapter WHERE id = ?").run(opts.where.id);
    return { id: opts.where.id };
  },
};

// ===== Progress =====
const progress = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Progress";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.userId) { conditions.push("userId = ?"); params.push(opts.where.userId); }
    if (opts.where?.chapterId) {
      if (Array.isArray(opts.where.chapterId.in)) {
        const placeholders = opts.where.chapterId.in.map(() => "?").join(",");
        conditions.push(`chapterId IN (${placeholders})`);
        params.push(...opts.where.chapterId.in);
      }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    const rows = db.prepare(sql).all(...params) as any[];
    return rows.map(r => ({ ...r, completed: bool(r.completed) }));
  },
  upsert(opts: any) {
    const w = opts.where.userId_chapterId;
    const existing = db.prepare("SELECT * FROM Progress WHERE userId = ? AND chapterId = ?").get(w.userId, w.chapterId) as any;
    if (existing) {
      const updates: string[] = [];
      const params: any[] = [];
      if (opts.update.completed !== undefined) { updates.push("completed = ?"); params.push(opts.update.completed ? 1 : 0); }
      if (opts.update.watchedSeconds !== undefined) { updates.push("watchedSeconds = ?"); params.push(opts.update.watchedSeconds); }
      if (updates.length) {
        updates.push("updatedAt = datetime('now')");
        db.prepare(`UPDATE Progress SET ${updates.join(", ")} WHERE userId = ? AND chapterId = ?`).run(...params, w.userId, w.chapterId);
      }
      return db.prepare("SELECT * FROM Progress WHERE userId = ? AND chapterId = ?").get(w.userId, w.chapterId);
    }
    const d = opts.create;
    const id = cuid();
    db.prepare("INSERT INTO Progress (id,userId,chapterId,completed,watchedSeconds,updatedAt) VALUES (?,?,?,?,?,datetime('now'))")
      .run(id, d.userId, d.chapterId, d.completed ? 1 : 0, d.watchedSeconds || 0);
    return db.prepare("SELECT * FROM Progress WHERE id = ?").get(id);
  },
  count(opts: any = {}) {
    let sql = "SELECT COUNT(*) as cnt FROM Progress";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.userId) { conditions.push("userId = ?"); params.push(opts.where.userId); }
    if (opts.where?.completed !== undefined) { conditions.push("completed = ?"); params.push(opts.where.completed ? 1 : 0); }
    if (opts.where?.chapterId) {
      if (Array.isArray(opts.where.chapterId.in)) {
        const placeholders = opts.where.chapterId.in.map(() => "?").join(",");
        conditions.push(`chapterId IN (${placeholders})`);
        params.push(...opts.where.chapterId.in);
      }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    const r = db.prepare(sql).get(...params) as any;
    return r.cnt;
  },
};

// ===== Comment =====
const comment = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Comment";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.targetType) { conditions.push("targetType = ?"); params.push(opts.where.targetType); }
    if (opts.where?.targetId) { conditions.push("targetId = ?"); params.push(opts.where.targetId); }
    if (opts.where?.userId) { conditions.push("userId = ?"); params.push(opts.where.userId); }
    if (opts.where?.rating) {
      if (opts.where.rating.gt !== undefined) { conditions.push("rating > ?"); params.push(opts.where.rating.gt); }
    }
    if (opts.where?.createdAt) {
      if (opts.where.createdAt.gte) { conditions.push("createdAt >= ?"); params.push(opts.where.createdAt.gte.toISOString()); }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    if (opts.orderBy) {
      const [f, d] = Object.entries(opts.orderBy)[0];
      sql += ` ORDER BY ${f} ${d}`;
    }
    const rows = db.prepare(sql).all(...params) as any[];
    let result: any[] = rows;
    if (opts.include?.user) {
      result = rows.map(r => {
        const u = db.prepare("SELECT * FROM User WHERE id = ?").get(r.userId) as any;
        const userData: any = {};
        if (opts.include.user.select) {
          for (const [k, v] of Object.entries(opts.include.user.select)) { if (v) userData[k] = u[k]; }
        } else {
          userData.id = u.id; userData.name = u.name;
        }
        return { ...r, user: userData };
      });
    }
    return result;
  },
  findFirst(opts: any = {}) {
    let sql = "SELECT * FROM Comment";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.userId) { conditions.push("userId = ?"); params.push(opts.where.userId); }
    if (opts.where?.createdAt?.gte) { conditions.push("createdAt >= ?"); params.push(opts.where.createdAt.gte.toISOString()); }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    sql += " ORDER BY createdAt DESC LIMIT 1";
    const row = db.prepare(sql).get(...params) as any;
    return row || null;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO Comment (id,userId,targetType,targetId,content,rating,createdAt) VALUES (?,?,?,?,?,?,datetime('now'))")
      .run(id, d.userId, d.targetType, d.targetId, d.content, d.rating || 0);
    const row = db.prepare("SELECT * FROM Comment WHERE id = ?").get(id) as any;
    const u = db.prepare("SELECT * FROM User WHERE id = ?").get(d.userId) as any;
    return { ...row, user: { id: u.id, name: u.name } };
  },
  count(opts: any = {}) {
    let sql = "SELECT COUNT(*) as cnt FROM Comment";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.targetType) { conditions.push("targetType = ?"); params.push(opts.where.targetType); }
    if (opts.where?.targetId) { conditions.push("targetId = ?"); params.push(opts.where.targetId); }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    const r = db.prepare(sql).get(...params) as any;
    return r.cnt;
  },
};

// ===== Bookmark =====
const bookmark = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Bookmark";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where?.userId) { conditions.push("userId = ?"); params.push(opts.where.userId); }
    if (opts.where?.targetType) { conditions.push("targetType = ?"); params.push(opts.where.targetType); }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    const rows = db.prepare(sql).all(...params) as any[];
    return rows;
  },
  findUnique(opts: any) {
    const w = opts.where.userId_targetType_targetId;
    const row = db.prepare("SELECT * FROM Bookmark WHERE userId = ? AND targetType = ? AND targetId = ?")
      .get(w.userId, w.targetType, w.targetId) as any;
    return row || null;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO Bookmark (id,userId,targetType,targetId,createdAt) VALUES (?,?,?,?,datetime('now'))")
      .run(id, d.userId, d.targetType, d.targetId);
    return { id, ...d };
  },
  delete(opts: any) {
    db.prepare("DELETE FROM Bookmark WHERE id = ?").run(opts.where.id);
    return { id: opts.where.id };
  },
  count(opts: any = {}) {
    let sql = "SELECT COUNT(*) as cnt FROM Bookmark";
    const params: any[] = [];
    if (opts.where?.userId) { sql += " WHERE userId = ?"; params.push(opts.where.userId); }
    const r = db.prepare(sql).get(...params) as any;
    return r.cnt;
  },
};

// ===== Article =====
const article = {
  findMany(opts: any = {}) {
    let sql = "SELECT * FROM Article";
    const params: any[] = [];
    const conditions: string[] = [];
    if (opts.where) {
      if (opts.where.columnId) { conditions.push("Article.columnId = ?"); params.push(opts.where.columnId); }
      if (opts.where.id) { conditions.push("Article.id = ?"); params.push(opts.where.id); }
      if (opts.where.column) {
        sql = "SELECT Article.* FROM Article INNER JOIN \"Column\" ON Article.columnId = \"Column\".id";
        if (opts.where.column.isPublished !== undefined) {
          conditions.push("\"Column\".isPublished = ?");
          params.push(opts.where.column.isPublished ? 1 : 0);
        }
      }
      if (opts.where.OR) {
        const orConds: string[] = [];
        for (const cond of opts.where.OR) {
          for (const [k, v] of Object.entries(cond)) {
            if (k === "title" || k === "excerpt" || k === "titleEn" || k === "excerptEn") {
              orConds.push(`Article.${k} LIKE ?`);
              params.push(`%${v}%`);
            }
          }
        }
        if (orConds.length) conditions.push("(" + orConds.join(" OR ") + ")");
      }
      if (opts.where.title && typeof opts.where.title === "object" && opts.where.title.contains) {
        conditions.push("Article.title LIKE ?");
        params.push(`%${opts.where.title.contains}%`);
      }
      if (opts.where.excerpt && typeof opts.where.excerpt === "object" && opts.where.excerpt.contains) {
        conditions.push("Article.excerpt LIKE ?");
        params.push(`%${opts.where.excerpt.contains}%`);
      }
    }
    if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY Article.${f} ${d}`; }
    if (opts.take) sql += ` LIMIT ${opts.take}`;
    const rows = db.prepare(sql).all(...params) as any[];
    let result = rows.map(a => ({ ...a, isFree: bool(a.isFree), excerpt: a.excerpt ?? null, titleEn: a.titleEn ?? null, excerptEn: a.excerptEn ?? null, contentEn: a.contentEn ?? null, summaryEn: a.summaryEn ?? null }));
    if (opts.include?.column) {
      for (const r of result) {
        const colRow = db.prepare("SELECT * FROM \"Column\" WHERE id = ?").get((r as any).columnId) as any;
        const colData: any = {};
        if (opts.include.column.select) {
          for (const [ck, cv] of Object.entries(opts.include.column.select)) {
            if (cv) colData[ck] = colRow[ck];
          }
        } else {
          colData.id = colRow.id; colData.title = colRow.title; colData.titleEn = colRow.titleEn;
        }
        (r as any).column = colData;
      }
    }
    if (opts.select) {
      result = result.map(r => {
        const out: any = {};
        for (const [k, v] of Object.entries(opts.select)) {
          if (v === true) out[k] = (r as any)[k];
        }
        return out;
      });
    }
    return result;
  },
  findUnique(opts: any) {
    const row = db.prepare("SELECT * FROM Article WHERE id = ?").get(opts.where.id) as any;
    if (!row) return null;
    const a = { ...row, isFree: bool(row.isFree), excerpt: row.excerpt ?? null };
    if (opts.select) {
      const result: any = {};
      for (const [k, v] of Object.entries(opts.select)) {
        if (v === true) result[k] = (a as any)[k];
        if (k === "column" && typeof v === "object") {
          const colRow = db.prepare("SELECT * FROM \"Column\" WHERE id = ?").get(a.columnId) as any;
          result.column = {};
          for (const [ck, cv] of Object.entries(v.select)) {
            if (cv) result.column[ck] = colRow[ck];
          }
        }
      }
      return result;
    }
    return a;
  },
  findFirst(opts: any = {}) {
    let sql = "SELECT * FROM Article";
    const params: any[] = [];
    if (opts.where?.columnId) { sql += " WHERE columnId = ?"; params.push(opts.where.columnId); }
    if (opts.orderBy) { const [f, d] = Object.entries(opts.orderBy)[0]; sql += ` ORDER BY ${f} ${d}`; }
    sql += " LIMIT 1";
    const row = db.prepare(sql).get(...params) as any;
    if (!row) return null;
    if (opts.select) { const result: any = {}; for (const [k,v] of Object.entries(opts.select)) { if (v) result[k] = row[k]; } return result; }
    return row;
  },
  create(opts: any) {
    const d = opts.data;
    const id = cuid();
    db.prepare("INSERT INTO Article (id,columnId,title,titleEn,summary,summaryEn,excerpt,excerptEn,content,contentEn,isFree,sortOrder,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now'))")
      .run(id, d.columnId, d.title, d.titleEn||null, d.summary, d.summaryEn||null, d.excerpt||null, d.excerptEn||null, d.content, d.contentEn||null, d.isFree?1:0, d.sortOrder||0);
    return { id, ...d };
  },
  delete(opts: any) {
    db.prepare("DELETE FROM Article WHERE id = ?").run(opts.where.id);
    return { id: opts.where.id };
  },
  count(opts: any = {}) {
    let sql = "SELECT COUNT(*) as cnt FROM Article";
    const params: any[] = [];
    if (opts.where?.columnId) { sql += " WHERE columnId = ?"; params.push(opts.where.columnId); }
    const r = db.prepare(sql).get(...params) as any;
    return r.cnt;
  },
};

export const prisma = { course, column, user, purchase, chapter, article, progress, comment, bookmark };
