import { PrismaClient } from "@prisma/client";
import { enrichUniversityLocation } from "../src/lib/scraper/enrichLocation";

const prisma = new PrismaClient();

interface SeedUniversity {
  nameEn: string;
  nameZh: string;
  region: "MAINLAND_CHINA" | "HONG_KONG" | "TAIWAN";
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  campusImageUrl: string;
  officialWebsite: string;
  admissionsUrl: string;
  portalUrl: string;
  scholarships: {
    name: string;
    type: "CSC" | "PROVINCIAL" | "UNIVERSITY" | "HK_UGC" | "TAIWAN_MOE" | "OTHER";
    degreeLevel: "BACHELOR" | "MASTER" | "PHD" | "ALL";
    coverage: {
      tuition: string;
      accommodation: string;
      monthlyStipend: string;
      medicalInsurance: string;
    };
    applicationFee: string;
    paymentMethods: string;
    status: "OPEN" | "UPCOMING" | "CLOSED" | "UNKNOWN";
    openDate: Date;
    deadlineDate: Date;
    intakeTerm: string;
    requirements: string[];
    formLinks: { label: string; url: string }[];
    applicationDetails: string;
    confidenceScore: number;
    sourceUrl: string;
  }[];
}

const SEED_UNIVERSITIES: SeedUniversity[] = [
  // ==================== MAINLAND CHINA ====================
  {
    nameEn: "Southern University of Science and Technology (SUSTech)",
    nameZh: "南方科技大学",
    region: "MAINLAND_CHINA",
    city: "Shenzhen",
    province: "Guangdong",
    latitude: 22.5968,
    longitude: 113.9985,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/SUSTech_Administration_Building.jpg/1280px-SUSTech_Administration_Building.jpg",
    officialWebsite: "https://www.sustech.edu.cn/en/",
    admissionsUrl: "https://international.sustech.edu.cn/admission/",
    portalUrl: "https://ehall.sustech.edu.cn/",
    scholarships: [
      {
        name: "SUSTech Integrated Master-PhD / PhD Fellowship",
        type: "UNIVERSITY",
        degreeLevel: "PHD",
        coverage: {
          tuition: "100% Full Tuition Waiver",
          accommodation: "On-campus dormitory or housing subsidy",
          monthlyStipend: "5,000 – 7,000 RMB/month",
          medicalInsurance: "Comprehensive Medical Insurance included",
        },
        applicationFee: "Free",
        paymentMethods: "No application fee required",
        status: "OPEN",
        openDate: new Date("2026-10-15T00:00:00Z"),
        deadlineDate: new Date("2027-03-31T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Passport bio-page",
          "Notarized highest degree & official transcripts",
          "Two academic recommendation letters",
          "IELTS (6.5+) or TOEFL (85+)",
          "Research proposal & supervisor acceptance letter",
          "Foreigner Physical Examination Form",
        ],
        formLinks: [
          { label: "SUSTech Graduate Admissions", url: "https://gs.sustech.edu.cn/" },
          { label: "Foreigner Physical Exam Form", url: "https://international.sustech.edu.cn/" },
        ],
        applicationDetails:
          "1. Contact a prospective SUSTech faculty advisor.\n2. Submit online application via the Graduate Admissions portal.\n3. Attend online academic interview.\n4. Receive pre-admission and fellowship confirmation.",
        confidenceScore: 92,
        sourceUrl: "https://international.sustech.edu.cn/admission/",
      },
      {
        name: "SUSTech International Undergraduate Scholarship",
        type: "UNIVERSITY",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Full Tuition + Accommodation + Living Allowance",
          accommodation: "Free on-campus dorm",
          monthlyStipend: "Approx. 1,500 RMB/month (living stipend)",
          medicalInsurance: "800 RMB/year covered",
        },
        applicationFee: "Free",
        paymentMethods: "No application fee",
        status: "OPEN",
        openDate: new Date("2026-11-01T00:00:00Z"),
        deadlineDate: new Date("2027-02-28T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "High school graduation certificate & transcripts",
          "SAT / ACT / IB / A-Level scores",
          "English proficiency (IELTS 6.0 / TOEFL 80)",
          "Personal statement",
        ],
        formLinks: [
          { label: "SUSTech Undergraduate Portal", url: "https://international.sustech.edu.cn/admission/" },
        ],
        applicationDetails:
          "1. Register on SUSTech International Admissions.\n2. Upload academic credentials and standardized test scores.\n3. Complete online interview.",
        confidenceScore: 88,
        sourceUrl: "https://international.sustech.edu.cn/admission/",
      },
    ],
  },
  {
    nameEn: "Shenzhen University (SZU)",
    nameZh: "深圳大学",
    region: "MAINLAND_CHINA",
    city: "Shenzhen",
    province: "Guangdong",
    latitude: 22.533,
    longitude: 113.9367,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Shenzhen_University_Lihu_Campus.jpg/1280px-Shenzhen_University_Lihu_Campus.jpg",
    officialWebsite: "https://en.szu.edu.cn/",
    admissionsUrl: "https://lxs.szu.edu.cn/",
    portalUrl: "https://szu.17gz.org/",
    scholarships: [
      {
        name: "Guangdong Government Outstanding International Student Scholarship",
        type: "PROVINCIAL",
        degreeLevel: "ALL",
        coverage: {
          tuition: "One-time award: 10,000 RMB (UG) / 20,000 RMB (Master) / 30,000 RMB (PhD)",
          accommodation: "Self-funded or paired with SZU tuition waiver",
          monthlyStipend: "Lump-sum annual award",
          medicalInsurance: "800 RMB/year (student responsibility unless waived)",
        },
        applicationFee: "400 RMB",
        paymentMethods: "Alipay, WeChat Pay, UnionPay",
        status: "OPEN",
        openDate: new Date("2026-11-15T00:00:00Z"),
        deadlineDate: new Date("2027-04-30T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "SZU Online Application Form",
          "Passport copy & visa page",
          "Notarized transcripts & degree certificate",
          "HSK 4/5 or IELTS 6.0+ (for English-taught)",
          "Non-criminal record certificate",
        ],
        formLinks: [
          { label: "SZU International Portal", url: "https://szu.17gz.org/" },
          { label: "SZU Admissions Guide", url: "https://lxs.szu.edu.cn/" },
        ],
        applicationDetails:
          "1. Apply to SZU degree program via szu.17gz.org.\n2. Pay 400 RMB application fee.\n3. Submit scholarship application form during admission window.",
        confidenceScore: 86,
        sourceUrl: "https://lxs.szu.edu.cn/",
      },
    ],
  },
  {
    nameEn: "University of Science and Technology of China (USTC)",
    nameZh: "中国科学技术大学",
    region: "MAINLAND_CHINA",
    city: "Hefei",
    province: "Anhui",
    latitude: 31.8369,
    longitude: 117.2699,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/USTC_West_Campus_Library.jpg/1280px-USTC_West_Campus_Library.jpg",
    officialWebsite: "https://en.ustc.edu.cn/",
    admissionsUrl: "https://ic.ustc.edu.cn/",
    portalUrl: "https://isa.ustc.edu.cn/",
    scholarships: [
      {
        name: "USTC Fellowship (CSC Type B & ANSO Scholarship)",
        type: "CSC",
        degreeLevel: "PHD",
        coverage: {
          tuition: "100% Full Tuition Waiver",
          accommodation: "Free on-campus dorm or 1,000 RMB/month subsidy",
          monthlyStipend: "3,500 – 7,000 RMB/month",
          medicalInsurance: "Comprehensive Medical Insurance (800 RMB/year)",
        },
        applicationFee: "Free",
        paymentMethods: "No application fee",
        status: "OPEN",
        openDate: new Date("2026-10-20T00:00:00Z"),
        deadlineDate: new Date("2027-02-15T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "USTC Online Application & CSC/ANSO Form",
          "Study or Research Proposal (min 800 words)",
          "Two recommendation letters from professors",
          "Official transcripts & degree certificates",
          "Foreigner Physical Examination Form",
          "English or Chinese proficiency certificate",
        ],
        formLinks: [
          { label: "USTC ISA Portal", url: "https://isa.ustc.edu.cn/" },
          { label: "CSC Campus China Portal", url: "https://studyinchina.csc.edu.cn/" },
        ],
        applicationDetails:
          "1. Create an account on isa.ustc.edu.cn.\n2. Select CSC Type B or ANSO-CAS-TWAS/USTC Fellowship.\n3. Upload notarized documents before February 15.",
        confidenceScore: 94,
        sourceUrl: "https://ic.ustc.edu.cn/",
      },
    ],
  },
  {
    nameEn: "Zhejiang University (ZJU)",
    nameZh: "浙江大学",
    region: "MAINLAND_CHINA",
    city: "Hangzhou",
    province: "Zhejiang",
    latitude: 30.3025,
    longitude: 120.0867,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Zhejiang_University_Zijingang_Campus.jpg/1280px-Zhejiang_University_Zijingang_Campus.jpg",
    officialWebsite: "https://www.zju.edu.cn/english/",
    admissionsUrl: "https://iczu.zju.edu.cn/",
    portalUrl: "https://isinfosys.zju.edu.cn/",
    scholarships: [
      {
        name: "Chinese Government Scholarship (ZJU High-Level Postgraduate)",
        type: "CSC",
        degreeLevel: "MASTER",
        coverage: {
          tuition: "100% Full Tuition Waiver",
          accommodation: "Free university dormitory",
          monthlyStipend: "3,000 RMB/month (Master) / 3,500 RMB/month (PhD)",
          medicalInsurance: "Included (800 RMB/year)",
        },
        applicationFee: "800 RMB",
        paymentMethods: "Alipay, WeChat Pay, International Visa/Mastercard, Bank Transfer",
        status: "OPEN",
        openDate: new Date("2026-11-01T00:00:00Z"),
        deadlineDate: new Date("2027-02-28T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "CSC Application Form (Agency No. 10335)",
          "ZJU Online Application Form",
          "Two letters of recommendation",
          "Personal statement & study plan",
          "HSK 5 (Chinese-taught) or IELTS 6.5 / TOEFL 90",
          "Physical Examination Record",
        ],
        formLinks: [
          { label: "ZJU International College", url: "https://iczu.zju.edu.cn/" },
          { label: "ZJU Application System", url: "https://isinfosys.zju.edu.cn/" },
        ],
        applicationDetails:
          "1. Submit CSC application using Agency Number 10335.\n2. Complete ZJU online application and pay 800 RMB fee.\n3. Departmental review & interview.",
        confidenceScore: 95,
        sourceUrl: "https://iczu.zju.edu.cn/",
      },
    ],
  },
  {
    nameEn: "Zhejiang University of Science and Technology (ZUST)",
    nameZh: "浙江科技大学",
    region: "MAINLAND_CHINA",
    city: "Hangzhou",
    province: "Zhejiang",
    latitude: 30.222,
    longitude: 120.036,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/ZUST_Xiaoheshan_Campus.jpg/1280px-ZUST_Xiaoheshan_Campus.jpg",
    officialWebsite: "https://en.zust.edu.cn/",
    admissionsUrl: "https://ies.zust.edu.cn/",
    portalUrl: "https://zust.17gz.org/",
    scholarships: [
      {
        name: "Zhejiang Provincial Government Scholarship & ZUST Freshman Scholarship",
        type: "PROVINCIAL",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Full or Partial Tuition Waiver (20,000 – 30,000 RMB/year)",
          accommodation: "Partial subsidy or standard dorm rate",
          monthlyStipend: "Not included for Provincial; Merit tier available",
          medicalInsurance: "800 RMB/year",
        },
        applicationFee: "400 RMB",
        paymentMethods: "Alipay, WeChat Pay, Bank Transfer",
        status: "OPEN",
        openDate: new Date("2026-11-10T00:00:00Z"),
        deadlineDate: new Date("2027-05-30T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Passport copy",
          "High school diploma & transcripts",
          "English or HSK proficiency",
          "Foreigner Physical Exam Form",
          "Non-criminal record",
        ],
        formLinks: [
          { label: "ZUST International Portal", url: "https://zust.17gz.org/" },
        ],
        applicationDetails:
          "1. Apply via zust.17gz.org.\n2. Select Zhejiang Provincial Scholarship option.\n3. Pay 400 RMB registration fee upon pre-check.",
        confidenceScore: 84,
        sourceUrl: "https://ies.zust.edu.cn/",
      },
    ],
  },
  {
    nameEn: "Jiangsu University (JSU)",
    nameZh: "江苏大学",
    region: "MAINLAND_CHINA",
    city: "Zhenjiang",
    province: "Jiangsu",
    latitude: 32.199,
    longitude: 119.512,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Jiangsu_University_Main_Building.jpg/1280px-Jiangsu_University_Main_Building.jpg",
    officialWebsite: "https://eng.ujs.edu.cn/",
    admissionsUrl: "https://oec.ujs.edu.cn/",
    portalUrl: "https://admission.ujs.edu.cn/",
    scholarships: [
      {
        name: "JSU Presidential Scholarship & Jasmine Jiangsu Scholarship",
        type: "UNIVERSITY",
        degreeLevel: "ALL",
        coverage: {
          tuition: "100% Tuition Waiver (PhD) / 20,000 RMB (Master) / 10,000 RMB (UG)",
          accommodation: "Free on-campus dorm (PhD) or subsidized",
          monthlyStipend: "5,000 RMB/year (PhD) + research assistantship",
          medicalInsurance: "800 RMB/year",
        },
        applicationFee: "400 RMB",
        paymentMethods: "Alipay, WeChat Pay, International Bank Card",
        status: "OPEN",
        openDate: new Date("2026-10-01T00:00:00Z"),
        deadlineDate: new Date("2027-06-15T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Passport bio-page",
          "Notarized highest diploma & transcripts",
          "Two recommendation letters (postgraduate)",
          "English proficiency (IELTS 6.0 / TOEFL 70) or HSK 4",
          "Family financial support statement",
        ],
        formLinks: [
          { label: "JSU Online Admission", url: "https://admission.ujs.edu.cn/" },
        ],
        applicationDetails:
          "1. Register on admission.ujs.edu.cn.\n2. Upload documents and select Presidential / Jasmine Scholarship.\n3. Pay 400 RMB fee.",
        confidenceScore: 85,
        sourceUrl: "https://oec.ujs.edu.cn/",
      },
    ],
  },

  // ==================== HONG KONG ====================
  {
    nameEn: "The University of Hong Kong (HKU)",
    nameZh: "香港大学",
    region: "HONG_KONG",
    city: "Hong Kong",
    province: "Hong Kong SAR",
    latitude: 22.283,
    longitude: 114.1371,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Main_Building%2C_University_of_Hong_Kong.jpg/1280px-Main_Building%2C_University_of_Hong_Kong.jpg",
    officialWebsite: "https://www.hku.hk/",
    admissionsUrl: "https://admissions.hku.hk/",
    portalUrl: "https://admissions.hku.hk/apply",
    scholarships: [
      {
        name: "Hong Kong PhD Fellowship Scheme (HKPFS) + HKU Presidential PhD",
        type: "HK_UGC",
        degreeLevel: "PHD",
        coverage: {
          tuition: "100% Full Tuition Waiver (~42,100 HKD/year)",
          accommodation: "Guaranteed Year 1 hall place + housing allowance",
          monthlyStipend: "28,100 HKD/month + 14,000 HKD/year travel allowance",
          medicalInsurance: "University Health Service covered",
        },
        applicationFee: "300 HKD",
        paymentMethods: "Visa, Mastercard, UnionPay",
        status: "CLOSED",
        openDate: new Date("2026-09-01T00:00:00Z"),
        deadlineDate: new Date("2026-12-01T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "RGC HKPFS Reference Number",
          "Academic transcripts & degree certificates",
          "Research proposal",
          "Two academic referees",
          "IELTS (6.5, no subtest < 5.5) or TOEFL (80)",
        ],
        formLinks: [
          { label: "HKU Graduate School", url: "https://gradsch.hku.hk/" },
          { label: "RGC HKPFS Portal", url: "https://cerg1.ugc.edu.hk/hkpfs/" },
        ],
        applicationDetails:
          "1. Submit initial application on RGC HKPFS portal by Dec 1.\n2. Complete full HKU Graduate School application with HKPFS reference number.",
        confidenceScore: 96,
        sourceUrl: "https://gradsch.hku.hk/",
      },
      {
        name: "HKU Entrance Scholarships for Non-Local Undergraduates",
        type: "UNIVERSITY",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Up to 100% Full Tuition + Living Allowance",
          accommodation: "Residential hall fees covered for top tier",
          monthlyStipend: "Up to 50,000 HKD/year living allowance",
          medicalInsurance: "Included in student fee",
        },
        applicationFee: "450 HKD",
        paymentMethods: "Visa, Mastercard, Alipay, UnionPay",
        status: "OPEN",
        openDate: new Date("2026-10-04T00:00:00Z"),
        deadlineDate: new Date("2027-08-22T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "High school transcripts & predicted/final grades",
          "IB / A-Level / SAT / Gaokao scores",
          "Personal statement",
          "IELTS 6.5 or TOEFL 93",
        ],
        formLinks: [
          { label: "HKU Undergraduate Admissions", url: "https://admissions.hku.hk/" },
        ],
        applicationDetails:
          "1. Apply via HKU Non-JUPAS portal.\n2. All applicants are automatically considered for Entrance Scholarships based on academic merit.",
        confidenceScore: 91,
        sourceUrl: "https://admissions.hku.hk/",
      },
    ],
  },
  {
    nameEn: "Hong Kong University of Science and Technology (HKUST)",
    nameZh: "香港科技大学",
    region: "HONG_KONG",
    city: "Hong Kong",
    province: "Hong Kong SAR",
    latitude: 22.3364,
    longitude: 114.2655,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/HKUST_Atrium_2019.jpg/1280px-HKUST_Atrium_2019.jpg",
    officialWebsite: "https://hkust.edu.hk/",
    admissionsUrl: "https://join.hkust.edu.hk/",
    portalUrl: "https://join.hkust.edu.hk/apply",
    scholarships: [
      {
        name: "HKUST University Admissions Scholarship",
        type: "UNIVERSITY",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Full Tuition (170,000 HKD/year) + 60,000 HKD/year living allowance",
          accommodation: "Priority on-campus student hall",
          monthlyStipend: "5,000 HKD/month equivalent (annualized)",
          medicalInsurance: "Student medical plan included",
        },
        applicationFee: "450 HKD",
        paymentMethods: "Visa, Mastercard, UnionPay, Alipay",
        status: "OPEN",
        openDate: new Date("2026-10-01T00:00:00Z"),
        deadlineDate: new Date("2027-01-12T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Official high school transcripts",
          "Public exam results (IB/A-Level/SAT)",
          "Personal statement & 1 academic reference",
          "IELTS 6.0 / TOEFL 80",
        ],
        formLinks: [
          { label: "HKUST Undergraduate Admissions", url: "https://join.hkust.edu.hk/" },
        ],
        applicationDetails:
          "1. Submit Main Round application before January 12.\n2. Scholarship offers are issued concurrently with admission offers.",
        confidenceScore: 93,
        sourceUrl: "https://join.hkust.edu.hk/",
      },
    ],
  },
  {
    nameEn: "The Chinese University of Hong Kong (CUHK)",
    nameZh: "香港中文大学",
    region: "HONG_KONG",
    city: "Hong Kong",
    province: "Hong Kong SAR",
    latitude: 22.4196,
    longitude: 114.2068,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/CUHK_University_Mall_2019.jpg/1280px-CUHK_University_Mall_2019.jpg",
    officialWebsite: "https://www.cuhk.edu.hk/english/",
    admissionsUrl: "https://admission.cuhk.edu.hk/",
    portalUrl: "https://admission.cuhk.edu.hk/apply",
    scholarships: [
      {
        name: "CUHK Full-Tuition & Belt and Road Scholarship",
        type: "HK_UGC",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "100% Full Tuition Waiver (178,000 HKD/year)",
          accommodation: "College hostel fee subsidized",
          monthlyStipend: "Up to 45,000 HKD/year allowance",
          medicalInsurance: "Basic student health service",
        },
        applicationFee: "450 HKD",
        paymentMethods: "Visa, Mastercard, UnionPay, AlipayHK",
        status: "OPEN",
        openDate: new Date("2026-10-08T00:00:00Z"),
        deadlineDate: new Date("2027-01-09T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "CUHK Online Application",
          "Academic transcripts & public exam scores",
          "Personal statement & referee report",
          "English proficiency (IELTS 6.0 / TOEFL 80)",
        ],
        formLinks: [
          { label: "CUHK Office of Admissions", url: "https://admission.cuhk.edu.hk/" },
        ],
        applicationDetails:
          "1. Apply in Advance Offer or Regular Round.\n2. Indicate scholarship interest in the portal.",
        confidenceScore: 90,
        sourceUrl: "https://admission.cuhk.edu.hk/",
      },
    ],
  },
  {
    nameEn: "The Hong Kong Polytechnic University (PolyU)",
    nameZh: "香港理工大学",
    region: "HONG_KONG",
    city: "Hong Kong",
    province: "Hong Kong SAR",
    latitude: 22.3046,
    longitude: 114.1796,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/PolyU_Jockey_Club_Innovation_Tower_2014.jpg/1280px-PolyU_Jockey_Club_Innovation_Tower_2014.jpg",
    officialWebsite: "https://www.polyu.edu.hk/",
    admissionsUrl: "https://www.polyu.edu.hk/study/",
    portalUrl: "https://www38.polyu.edu.hk/eAdmission/",
    scholarships: [
      {
        name: "PolyU Entry Scholarship for Outstanding International Students",
        type: "UNIVERSITY",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Full Tuition (160,000 HKD/year) + 50,000 HKD/year living allowance",
          accommodation: "Guaranteed Year 1–2 student hall",
          monthlyStipend: "~4,160 HKD/month equivalent",
          medicalInsurance: "Included",
        },
        applicationFee: "450 HKD",
        paymentMethods: "Visa, Mastercard, UnionPay, PPS",
        status: "OPEN",
        openDate: new Date("2026-09-25T00:00:00Z"),
        deadlineDate: new Date("2027-02-06T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Academic transcripts & certificates",
          "IELTS 6.0 or TOEFL 80",
          "Personal statement",
          "Portfolio (for Design applicants)",
        ],
        formLinks: [
          { label: "PolyU eAdmission", url: "https://www38.polyu.edu.hk/eAdmission/" },
        ],
        applicationDetails:
          "1. Apply via PolyU eAdmission before Early/Main round.\n2. Automatic consideration for Entry Scholarships.",
        confidenceScore: 89,
        sourceUrl: "https://www.polyu.edu.hk/study/",
      },
    ],
  },

  // ==================== TAIWAN ====================
  {
    nameEn: "National Taiwan University (NTU)",
    nameZh: "国立台湾大学",
    region: "TAIWAN",
    city: "Taipei",
    province: "Taipei City",
    latitude: 25.0173,
    longitude: 121.5398,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/NTU_Main_Library_2018.jpg/1280px-NTU_Main_Library_2018.jpg",
    officialWebsite: "https://www.ntu.edu.tw/english/",
    admissionsUrl: "https://admissions.ntu.edu.tw/",
    portalUrl: "https://admissions.ntu.edu.tw/apply/",
    scholarships: [
      {
        name: "NTU International Graduate & Undergraduate Outstanding Scholarship",
        type: "UNIVERSITY",
        degreeLevel: "ALL",
        coverage: {
          tuition: "100% Tuition Waiver (up to 65,000 NTD/semester)",
          accommodation: "Priority dormitory allocation",
          monthlyStipend: "6,000 – 10,000 NTD/month (Master/PhD)",
          medicalInsurance: "National Health Insurance (NHI) after 6 months",
        },
        applicationFee: "2,000 NTD (~65 USD)",
        paymentMethods: "Credit Card (Visa/Mastercard/JCB), Taiwan ATM Transfer",
        status: "OPEN",
        openDate: new Date("2026-10-01T00:00:00Z"),
        deadlineDate: new Date("2027-02-18T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Highest diploma & official transcripts (authenticated)",
          "Study plan / Statement of purpose",
          "Two recommendation letters",
          "TOCFL / HSK or IELTS / TOEFL",
          "Financial statement",
        ],
        formLinks: [
          { label: "NTU OIA Admissions", url: "https://admissions.ntu.edu.tw/" },
          { label: "Taiwan MOE Scholarship", url: "https://taiwanscholarship.moe.gov.tw/" },
        ],
        applicationDetails:
          "1. Submit First or Second Round application on admissions.ntu.edu.tw.\n2. Check the NTU Scholarship box in the online form.\n3. Pay 2,000 NTD application fee.",
        confidenceScore: 93,
        sourceUrl: "https://admissions.ntu.edu.tw/",
      },
    ],
  },
  {
    nameEn: "National Tsing Hua University (NTHU)",
    nameZh: "国立清华大学",
    region: "TAIWAN",
    city: "Hsinchu",
    province: "Hsinchu City",
    latitude: 24.7961,
    longitude: 120.9967,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/NTHU_Chengkung_Lake.jpg/1280px-NTHU_Chengkung_Lake.jpg",
    officialWebsite: "https://www.nthu.edu.tw/en/",
    admissionsUrl: "https://oga.site.nthu.edu.tw/",
    portalUrl: "https://nthu-en.inthu.tw/",
    scholarships: [
      {
        name: "NTHU International Student Scholarship (Type A Full)",
        type: "UNIVERSITY",
        degreeLevel: "PHD",
        coverage: {
          tuition: "100% Tuition & Credit Fee Waiver",
          accommodation: "On-campus dorm available",
          monthlyStipend: "20,000 – 40,000 NTD/month (PhD) / 5,000 NTD (Master)",
          medicalInsurance: "NHI eligible after residency period",
        },
        applicationFee: "Free (online application)",
        paymentMethods: "No application fee for international degree applicants",
        status: "OPEN",
        openDate: new Date("2026-12-01T00:00:00Z"),
        deadlineDate: new Date("2027-03-15T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Official transcripts & degree certificate",
          "Study plan & research proposal",
          "Two recommendation letters",
          "English or Chinese proficiency certificate",
          "NTHU Scholarship application form",
        ],
        formLinks: [
          { label: "NTHU Office of Global Affairs", url: "https://oga.site.nthu.edu.tw/" },
        ],
        applicationDetails:
          "1. Apply through NTHU International Admissions portal.\n2. Select NTHU International Student Scholarship during submission.",
        confidenceScore: 90,
        sourceUrl: "https://oga.site.nthu.edu.tw/",
      },
    ],
  },
  {
    nameEn: "National Yang Ming Chiao Tung University (NYCU)",
    nameZh: "国立阳明交通大学",
    region: "TAIWAN",
    city: "Hsinchu",
    province: "Hsinchu / Taipei",
    latitude: 24.7869,
    longitude: 120.9975,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/NCTU_Library.jpg/1280px-NCTU_Library.jpg",
    officialWebsite: "https://www.nycu.edu.tw/nycu/en/",
    admissionsUrl: "https://oia.nycu.edu.tw/en/",
    portalUrl: "https://portal.nycu.edu.tw/",
    scholarships: [
      {
        name: "NYCU International Student Scholarship & Taiwan MOE Scholarship",
        type: "TAIWAN_MOE",
        degreeLevel: "MASTER",
        coverage: {
          tuition: "Full Tuition Waiver + 40,000 NTD/semester (MOE)",
          accommodation: "On-campus dorm priority",
          monthlyStipend: "15,000 – 25,000 NTD/month",
          medicalInsurance: "NHI / Overseas student insurance",
        },
        applicationFee: "1,800 NTD",
        paymentMethods: "International Credit Card",
        status: "UPCOMING",
        openDate: new Date("2027-01-15T00:00:00Z"),
        deadlineDate: new Date("2027-03-15T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "Authenticated diploma & transcripts",
          "Two recommendation letters",
          "Study plan & CV",
          "English proficiency (TOEFL 79 / IELTS 6.0)",
        ],
        formLinks: [
          { label: "NYCU OIA", url: "https://oia.nycu.edu.tw/en/" },
        ],
        applicationDetails:
          "1. Apply concurrently to NYCU OIA and local Taiwan Representative Office for MOE Scholarship.\n2. NYCU Scholarship is evaluated automatically.",
        confidenceScore: 87,
        sourceUrl: "https://oia.nycu.edu.tw/en/",
      },
    ],
  },
  {
    nameEn: "I-Shou University (ISU)",
    nameZh: "义守大学",
    region: "TAIWAN",
    city: "Kaohsiung",
    province: "Kaohsiung City",
    latitude: 22.7281,
    longitude: 120.4058,
    campusImageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/I-Shou_University_Administration_Building.jpg/1280px-I-Shou_University_Administration_Building.jpg",
    officialWebsite: "https://www.isu.edu.tw/en/",
    admissionsUrl: "https://oia.isu.edu.tw/",
    portalUrl: "https://apply.isu.edu.tw/",
    scholarships: [
      {
        name: "I-Shou University International Student Scholarship",
        type: "UNIVERSITY",
        degreeLevel: "BACHELOR",
        coverage: {
          tuition: "Up to 100% Tuition Waiver (Year 1)",
          accommodation: "Free or 50% subsidized campus dormitory",
          monthlyStipend: "Work-study / TA stipends available",
          medicalInsurance: "Student group insurance + NHI",
        },
        applicationFee: "Free",
        paymentMethods: "No application fee",
        status: "UPCOMING",
        openDate: new Date("2027-01-05T00:00:00Z"),
        deadlineDate: new Date("2027-05-31T00:00:00Z"),
        intakeTerm: "Fall 2027",
        requirements: [
          "High school diploma & transcripts",
          "Financial proof (~3,000 USD)",
          "Study plan",
          "English or Chinese proficiency",
        ],
        formLinks: [
          { label: "ISU International Admissions", url: "https://oia.isu.edu.tw/" },
        ],
        applicationDetails:
          "1. Submit online application at apply.isu.edu.tw.\n2. Upload transcripts and scholarship application.",
        confidenceScore: 82,
        sourceUrl: "https://oia.isu.edu.tw/",
      },
    ],
  },
];

const FIELDS_BY_UNI: Record<string, string[]> = {
  "Southern University of Science and Technology (SUSTech)": ["CS", "SWE", "AI", "ML", "ROBOTICS", "BIG_DATA"],
  "Shenzhen University (SZU)": ["CS", "SWE", "AI", "E_COMMERCE", "MARKETING", "BUSINESS"],
  "University of Science and Technology of China (USTC)": ["CS", "AI", "ML", "ROBOTICS", "BIG_DATA", "ENGINEERING"],
  "Zhejiang University (ZJU)": ["CS", "SWE", "AI", "ML", "BIG_DATA", "E_COMMERCE", "MARKETING", "MEDICINE"],
  "Zhejiang University of Science and Technology (ZUST)": ["CS", "SWE", "IT", "E_COMMERCE", "MARKETING", "BUSINESS"],
  "Jiangsu University (JSU)": ["CS", "SWE", "IT", "ROBOTICS", "E_COMMERCE", "MEDICINE"],
  "The University of Hong Kong (HKU)": ["CS", "AI", "ML", "BIG_DATA", "BUSINESS", "MARKETING", "MEDICINE"],
  "Hong Kong University of Science and Technology (HKUST)": ["CS", "SWE", "AI", "ML", "BIG_DATA", "ROBOTICS", "MARKETING"],
  "The Chinese University of Hong Kong (CUHK)": ["CS", "AI", "ML", "BIG_DATA", "E_COMMERCE", "MARKETING", "BUSINESS"],
  "The Hong Kong Polytechnic University (PolyU)": ["CS", "SWE", "IT", "ROBOTICS", "E_COMMERCE", "MARKETING"],
  "National Taiwan University (NTU)": ["CS", "SWE", "AI", "ML", "BIG_DATA", "E_COMMERCE", "MARKETING", "MEDICINE"],
  "National Tsing Hua University (NTHU)": ["CS", "SWE", "AI", "ML", "ROBOTICS", "BIG_DATA", "ENGINEERING"],
  "National Yang Ming Chiao Tung University (NYCU)": ["CS", "SWE", "AI", "ML", "IT", "ROBOTICS", "MEDICINE"],
  "I-Shou University (ISU)": ["CS", "IT", "E_COMMERCE", "MARKETING", "BUSINESS", "MEDICINE"],
};

async function main() {
  console.log("Seeding ScholarScroll database...");

  for (const uni of SEED_UNIVERSITIES) {
    const enriched = await enrichUniversityLocation(uni.nameEn);
    const verifiedImageUrl = enriched.campusImageUrl ?? null;
    const uniFields = FIELDS_BY_UNI[uni.nameEn] ?? ["CS", "AI", "BUSINESS"];

    const existing = await prisma.university.findFirst({
      where: { nameEn: uni.nameEn },
      include: { scholarships: true },
    });

    if (existing) {
      await prisma.university.update({
        where: { id: existing.id },
        data: {
          campusImageUrl: verifiedImageUrl,
          ...(enriched.latitude ? { latitude: enriched.latitude } : {}),
          ...(enriched.longitude ? { longitude: enriched.longitude } : {}),
        },
      });
      for (const s of existing.scholarships) {
        await prisma.scholarship.update({
          where: { id: s.id },
          data: { fields: JSON.stringify(uniFields) },
        });
      }
      console.log(
        `Updated image & fields for: ${uni.nameEn} -> ${verifiedImageUrl ? "OK" : "fallback box"}`
      );
      continue;
    }

    await prisma.university.create({
      data: {
        nameEn: uni.nameEn,
        nameZh: uni.nameZh,
        region: uni.region,
        city: uni.city,
        province: uni.province,
        latitude: enriched.latitude ?? uni.latitude,
        longitude: enriched.longitude ?? uni.longitude,
        campusImageUrl: verifiedImageUrl,
        officialWebsite: uni.officialWebsite,
        admissionsUrl: uni.admissionsUrl,
        portalUrl: uni.portalUrl,
        lastScrapedAt: new Date(),
        scrapeStatus: "SUCCESS",
        scholarships: {
          create: uni.scholarships.map((s) => ({
            name: s.name,
            type: s.type,
            degreeLevel: s.degreeLevel,
            coverage: JSON.stringify(s.coverage),
            applicationFee: s.applicationFee,
            paymentMethods: s.paymentMethods,
            status: s.status,
            openDate: s.openDate,
            deadlineDate: s.deadlineDate,
            intakeTerm: s.intakeTerm,
            requirements: JSON.stringify(s.requirements),
            fields: JSON.stringify(uniFields),
            formLinks: JSON.stringify(s.formLinks),
            applicationDetails: s.applicationDetails,
            confidenceScore: s.confidenceScore,
            sourceUrl: s.sourceUrl,
          })),
        },
      },
    });
    console.log(`Seeded: ${uni.nameEn} (${uni.nameZh})`);
  }

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
