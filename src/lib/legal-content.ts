import type { Lang } from "./i18n-shared";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDoc {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export type LegalDocKey = "privacy" | "terms" | "refund";

const docs: Record<LegalDocKey, Record<Lang, LegalDoc>> = {
  privacy: {
    zh: {
      title: "隐私政策",
      lastUpdated: "最后更新：2026年8月14日",
      sections: [
        {
          heading: "1. 引言",
          paragraphs: [
            "岐黄学堂（Qihuang Academy，以下简称\"我们\"）尊重并保护所有用户的隐私。本隐私政策说明我们在您访问 qihuang.academy、注册账户、购买课程或专栏时，如何收集、使用、存储和保护您的个人信息。",
            "使用本网站即表示您同意本政策所述的信息处理方式。如您不同意，请停止使用本服务。",
          ],
        },
        {
          heading: "2. 我们收集的信息",
          paragraphs: ["我们仅收集为提供服务所必需的最少信息："],
          bullets: [
            "账户信息：注册时提供的电子邮箱、姓名和加密后的密码；",
            "交易信息：购买记录（购买内容、金额、支付货币）——支付卡信息由支付服务商（如 Stripe）处理，我们不会存储您的银行卡号；",
            "学习数据：观看进度、收藏、评论与评分；",
            "技术数据：IP 地址、浏览器类型、访问时间，用于安全防护与速率限制。",
          ],
        },
        {
          heading: "3. 信息的使用",
          paragraphs: ["收集的信息仅用于："],
          bullets: [
            "提供并改进课程与专栏服务；",
            "处理订单、开具凭证与客服支持；",
            "防止欺诈、滥用与未授权访问；",
            "在您同意的前提下发送服务通知（如课程更新）。",
          ],
        },
        {
          heading: "4. Cookie 与本地存储",
          paragraphs: [
            "我们使用必要的 Cookie 保存登录会话与语言偏好（中文/English）。本站不使用广告追踪 Cookie。",
            "您可随时通过浏览器设置清除 Cookie，但这可能导致您退出登录。",
          ],
        },
        {
          heading: "5. 第三方服务",
          paragraphs: [
            "我们使用极少数第三方服务，且仅在必要范围内共享数据：支付处理商（Stripe）接收完成交易所必需的信息；网站托管与数据存储服务商在受控环境中处理数据。",
            "我们不会出售、出租或交易您的个人信息。",
          ],
        },
        {
          heading: "6. 数据保留与安全",
          paragraphs: [
            "账户与交易数据在您使用服务期间保留；删除账户时，我们将在 30 天内删除或匿名化您的个人数据（依法必须保留的除外）。",
            "密码使用 bcrypt 算法加密存储，全站启用 HTTPS 传输加密。但互联网不存在绝对安全，请妥善保管您的账户凭据。",
          ],
        },
        {
          heading: "7. 您的权利（GDPR / CCPA）",
          paragraphs: [
            "如您位于欧盟（GDPR）或加州（CCPA），您有权：访问、更正、删除您的个人数据；撤回同意；导出数据（可携带权）；向监管机构投诉。",
            "行使以上权利请发送邮件至 privacy@qihuang.academy，我们将在 30 天内回复。",
          ],
        },
        {
          heading: "8. 未成年人",
          paragraphs: ["本服务不面向 16 岁以下用户，我们不会有意收集未成年人的个人信息。"],
        },
        {
          heading: "9. 政策更新",
          paragraphs: ["我们可能不时更新本政策，更新后将在本页公布并修改\"最后更新\"日期。重大变更将通过邮件通知您。"],
        },
        {
          heading: "10. 联系我们",
          paragraphs: ["任何隐私相关问题，请联系：privacy@qihuang.academy"],
        },
      ],
    },
    en: {
      title: "Privacy Policy",
      lastUpdated: "Last updated: August 14, 2026",
      sections: [
        {
          heading: "1. Introduction",
          paragraphs: [
            "Qihuang Academy (\u201cwe\u201d, \u201cus\u201d) respects and protects the privacy of all users. This Privacy Policy explains how we collect, use, store, and safeguard your information when you visit qihuang.academy, register an account, or purchase courses and columns.",
            "By using this website, you agree to the information practices described in this policy. If you do not agree, please discontinue use of the service.",
          ],
        },
        {
          heading: "2. Information We Collect",
          paragraphs: ["We collect only the minimum information necessary to provide the service:"],
          bullets: [
            "Account information: the email address, name, and bcrypt-hashed password you provide at registration;",
            "Transaction information: purchase records (item, amount, currency) \u2014 card details are processed by our payment provider (e.g. Stripe); we never store your card number;",
            "Learning data: viewing progress, bookmarks, comments, and ratings;",
            "Technical data: IP address, browser type, and access times, used for security and rate limiting.",
          ],
        },
        {
          heading: "3. How We Use Information",
          paragraphs: ["Collected information is used solely to:"],
          bullets: [
            "Provide and improve our courses and columns;",
            "Process orders, receipts, and customer support;",
            "Prevent fraud, abuse, and unauthorized access;",
            "Send service notifications (e.g. course updates) with your consent.",
          ],
        },
        {
          heading: "4. Cookies & Local Storage",
          paragraphs: [
            "We use strictly necessary cookies to keep you signed in and to remember your language preference (Chinese/English). We do not use advertising or tracking cookies.",
            "You may clear cookies at any time via your browser settings, though this will sign you out.",
          ],
        },
        {
          heading: "5. Third-Party Services",
          paragraphs: [
            "We use a minimal set of third-party services and share data only as necessary: our payment processor (Stripe) receives the information required to complete transactions; our hosting and data storage providers process data in controlled environments.",
            "We do not sell, rent, or trade your personal information.",
          ],
        },
        {
          heading: "6. Data Retention & Security",
          paragraphs: [
            "Account and transaction data are retained while you use the service. When you delete your account, we will delete or anonymize your personal data within 30 days, except where retention is required by law.",
            "Passwords are stored using bcrypt hashing, and the site enforces HTTPS encryption in transit. However, no system is perfectly secure \u2014 please safeguard your credentials.",
          ],
        },
        {
          heading: "7. Your Rights (GDPR / CCPA)",
          paragraphs: [
            "If you are located in the EU (GDPR) or California (CCPA), you have the right to: access, correct, and delete your personal data; withdraw consent; export your data (data portability); and lodge a complaint with a supervisory authority.",
            "To exercise these rights, email privacy@qihuang.academy and we will respond within 30 days.",
          ],
        },
        {
          heading: "8. Minors",
          paragraphs: ["The service is not directed at users under 16, and we do not knowingly collect personal information from minors."],
        },
        {
          heading: "9. Changes to This Policy",
          paragraphs: ["We may update this policy from time to time. Updates will be posted on this page with a revised \u201cLast updated\u201d date. Material changes will be announced by email."],
        },
        {
          heading: "10. Contact Us",
          paragraphs: ["For any privacy-related questions, contact: privacy@qihuang.academy"],
        },
      ],
    },
  },
  terms: {
    zh: {
      title: "服务条款",
      lastUpdated: "最后更新：2026年8月14日",
      sections: [
        {
          heading: "1. 条款的接受",
          paragraphs: [
            "欢迎使用岐黄学堂（Qihuang Academy）。注册账户或购买任何内容，即表示您同意本服务条款及《隐私政策》。",
            "若您代表机构使用本服务，则声明您有权使该机构受本条款约束。",
          ],
        },
        {
          heading: "2. 账户",
          paragraphs: [
            "您需提供真实、准确的注册信息，并妥善保管账户密码。账户项下的所有活动均视为您本人操作。",
            "我们发现账户存在安全风险或违反本条款时，有权暂停或终止该账户。",
          ],
        },
        {
          heading: "3. 购买与访问权限",
          paragraphs: [
            "课程与专栏采用一次性买断制：支付成功后您获得该内容的永久访问权（\u201c永久\u201d指本网站正常运营期间）。",
            "所有价格以美元（USD）标示，结算时可选择可用货币。汇率由我们参照市场汇率设定并可能调整。",
            "数字内容一经购买即视为已消费，退款情形详见《退款政策》。",
          ],
        },
        {
          heading: "4. 知识产权",
          paragraphs: [
            "本站全部内容（视频、文章、图文、商标、界面设计）均受知识产权法保护，权利归岐黄学堂或相应权利人所有。",
            "未经书面许可，您不得下载、录制、转载、售卖或公开发布任何付费内容。购买仅授予您个人的、不可转让的观看/阅读许可。",
          ],
        },
        {
          heading: "5. 用户行为规范",
          paragraphs: ["您承诺不进行以下行为："],
          bullets: [
            "共享账户或传播付费内容给未购买者；",
            "对网站进行反向工程、爬取、批量抓取或干扰正常运营；",
            "发布违法、侵权、辱骂性评论或垃圾信息；",
            "将课程内容用于无照行医或自诊自疗。",
          ],
        },
        {
          heading: "6. 免责声明",
          paragraphs: [
            "本站内容仅用于教育与文化传播目的，不构成医学诊断、治疗建议或处方。如有健康问题，请咨询当地持照医师。",
            "对于用户依据本站内容自行采取的行为及后果，我们不承担责任。",
            "服务按\u201c现状\u201d提供，我们不承诺服务不中断或无错误。",
          ],
        },
        {
          heading: "7. 责任限制",
          paragraphs: [
            "在法律允许的最大范围内，我们对任何间接、附带、特殊或后果性损害不承担责任；我们的累计责任不超过您在索赔发生前 12 个月内支付给我们的费用总额。",
          ],
        },
        {
          heading: "8. 条款修改与终止",
          paragraphs: [
            "我们可能不时修订本条款并在本页公布。继续使用服务即视为接受修订后的条款。",
            "您可随时停止使用并删除账户；我们亦可依法律规定或违规行为终止服务。",
          ],
        },
        {
          heading: "9. 适用法律",
          paragraphs: ["本条款受我们注册地法律管辖（以页面更新为准），争议应先友好协商解决。"],
        },
        {
          heading: "10. 联系我们",
          paragraphs: ["条款相关问题请联系：legal@qihuang.academy"],
        },
      ],
    },
    en: {
      title: "Terms of Service",
      lastUpdated: "Last updated: August 14, 2026",
      sections: [
        {
          heading: "1. Acceptance of Terms",
          paragraphs: [
            "Welcome to Qihuang Academy. By registering an account or purchasing any content, you agree to these Terms of Service and our Privacy Policy.",
            "If you use the service on behalf of an organization, you represent that you have authority to bind that organization to these terms.",
          ],
        },
        {
          heading: "2. Account",
          paragraphs: [
            "You must provide accurate registration information and keep your password secure. All activity under your account is deemed to be performed by you.",
            "We may suspend or terminate accounts that present security risks or violate these terms.",
          ],
        },
        {
          heading: "3. Purchases & Access",
          paragraphs: [
            "Courses and columns are one-time purchases: upon successful payment you receive lifetime access to that content (\u201clifetime\u201d means for as long as this website remains in operation).",
            "All prices are displayed in US Dollars (USD); available settlement currencies may be selected at checkout. Exchange rates are set by us with reference to market rates and may change.",
            "Digital content is deemed consumed upon purchase; refund situations are governed by our Refund Policy.",
          ],
        },
        {
          heading: "4. Intellectual Property",
          paragraphs: [
            "All content on this site (videos, articles, graphics, trademarks, UI design) is protected by intellectual property law and owned by Qihuang Academy or the respective rights holders.",
            "You may not download, record, redistribute, resell, or publicly post any paid content without written permission. A purchase grants only a personal, non-transferable viewing/reading license to you.",
          ],
        },
        {
          heading: "5. Acceptable Use",
          paragraphs: ["You agree not to:"],
          bullets: [
            "Share your account or distribute paid content to non-purchasers;",
            "Reverse-engineer, scrape, crawl, or disrupt the operation of the website;",
            "Post unlawful, infringing, abusive, or spam content in comments;",
            "Use course content for unlicensed medical practice or self-treatment.",
          ],
        },
        {
          heading: "6. Disclaimers",
          paragraphs: [
            "All content on this site is provided for education and cultural exchange purposes only. It does not constitute medical diagnosis, treatment advice, or prescriptions. Consult a licensed physician for any health concerns.",
            "We are not liable for actions you take based on site content or their consequences.",
            "The service is provided \u201cas is\u201d; we do not promise uninterrupted or error-free operation.",
          ],
        },
        {
          heading: "7. Limitation of Liability",
          paragraphs: [
            "To the maximum extent permitted by law, we are not liable for any indirect, incidental, special, or consequential damages; our aggregate liability shall not exceed the total fees you paid us in the 12 months preceding the claim.",
          ],
        },
        {
          heading: "8. Changes & Termination",
          paragraphs: [
            "We may revise these terms from time to time and post updates on this page. Continued use of the service constitutes acceptance of the revised terms.",
            "You may stop using the service and delete your account at any time; we may also terminate service as required by law or for violations.",
          ],
        },
        {
          heading: "9. Governing Law",
          paragraphs: ["These terms are governed by the law of our registration jurisdiction (as updated on this page). Disputes shall first be resolved through good-faith negotiation."],
        },
        {
          heading: "10. Contact Us",
          paragraphs: ["For questions about these terms, contact: legal@qihuang.academy"],
        },
      ],
    },
  },
  refund: {
    zh: {
      title: "退款政策",
      lastUpdated: "最后更新：2026年8月14日",
      sections: [
        {
          heading: "1. 总则",
          paragraphs: [
            "岐黄学堂的课程与专栏为数字内容，购买后即刻解锁访问权限。我们理解购买决策可能改变，因此提供以下有限退款保障。",
          ],
        },
        {
          heading: "2. 退款条件",
          paragraphs: ["同时满足以下条件的购买，可申请全额退款："],
          bullets: [
            "自付款之日起 7 天内提出申请；",
            "该内容的观看/阅读进度低于 20%（以平台学习进度记录为准）。",
          ],
        },
        {
          heading: "3. 不予退款的情形",
          paragraphs: ["出现以下任一情形，退款申请将被拒绝："],
          bullets: [
            "超过 7 天退款期限；",
            "内容进度已达到或超过 20%；",
            "存在账号共享、内容盗录或滥用退款政策的行为；",
            "同一用户对同类内容反复购买并退款。",
          ],
        },
        {
          heading: "4. 申请流程",
          paragraphs: [
            "请使用注册邮箱发送邮件至 refund@qihuang.academy，注明订单信息（购买内容、日期、注册邮箱）及退款原因。",
            "我们将在 5 个工作日内审核并回复。退款经原支付渠道原路退回，到账时间取决于支付服务商（通常 5\u201310 个工作日）。",
          ],
        },
        {
          heading: "5. 技术问题",
          paragraphs: [
            "如因平台技术故障导致您无法正常访问已购内容且我们无法修复，您可不受上述进度限制申请全额退款。",
          ],
        },
        {
          heading: "6. 联系我们",
          paragraphs: ["退款相关问题请联系：refund@qihuang.academy"],
        },
      ],
    },
    en: {
      title: "Refund Policy",
      lastUpdated: "Last updated: August 14, 2026",
      sections: [
        {
          heading: "1. General",
          paragraphs: [
            "Courses and columns on Qihuang Academy are digital products whose access is unlocked immediately after purchase. We understand plans change, so we offer the following limited refund protection.",
          ],
        },
        {
          heading: "2. Refund Eligibility",
          paragraphs: ["A full refund may be requested when all of the following are met:"],
          bullets: [
            "The request is submitted within 7 days of payment;",
            "Your viewing/reading progress for that content is below 20% (based on platform progress records).",
          ],
        },
        {
          heading: "3. Non-Refundable Cases",
          paragraphs: ["Refund requests will be declined if any of the following applies:"],
          bullets: [
            "The 7-day window has passed;",
            "Progress for the content has reached or exceeded 20%;",
            "There is evidence of account sharing, content piracy, or refund abuse;",
            "A repeated pattern of purchasing and refunding similar content.",
          ],
        },
        {
          heading: "4. How to Request",
          paragraphs: [
            "Email refund@qihuang.academy from your registered email address, including the order details (item purchased, date, registered email) and the reason for the refund.",
            "We will review and respond within 5 business days. Approved refunds are returned via the original payment method; arrival time depends on the payment processor (typically 5\u201310 business days).",
          ],
        },
        {
          heading: "5. Technical Issues",
          paragraphs: [
            "If a platform technical failure prevents you from accessing purchased content and we cannot fix it, you may request a full refund regardless of the progress limit above.",
          ],
        },
        {
          heading: "6. Contact Us",
          paragraphs: ["For refund questions, contact: refund@qihuang.academy"],
        },
      ],
    },
  },
};

export function getLegalDoc(key: LegalDocKey, lang: Lang): LegalDoc {
  return docs[key][lang];
}

export const LEGAL_LINKS: { href: string; key: string }[] = [
  { href: "/privacy", key: "footer.privacy" },
  { href: "/terms", key: "footer.terms" },
  { href: "/refund", key: "footer.refund" },
];
