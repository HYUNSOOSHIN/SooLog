// 이력서 내용 (기존 Gatsby 사이트의 gatsby-config.js siteMetadata 에서 옮김)

export interface Project {
    title: string;
    description: string;
    whatdidido: string[];
}
export interface WorkExperience {
    companyName: string;
    companySiteUrl: string;
    description: string;
    position: string;
    period: string;
    summaries: string[];
    projects: Project[];
}
export interface SideProject {
    title: string;
    links: { demo?: string; github?: string; android?: string; ios?: string };
    subject: string;
    img: string;
    descriptionList: string[];
}

export const workExperiences: WorkExperience[] = [
    {
        companyName: "에이비",
        companySiteUrl: "https://www.abworld.co.kr",
        description: "자체 WMS, PMS & 영림원 ERP 개발사",
        position: "Frontend Developer",
        period: "2023.08 - 현재 재직중",
        summaries: ["자체서비스 WMS, PMS 개발", "외주 프로젝트 개발"],
        projects: [
            {
                title: "COSMOS WMS",
                description: "에이비 물류관리 시스템",
                whatdidido: ["기간: 2023.08 - 진행중", "WebView 형식 앱 개발", "PWA 앱 개발", "FCM 기능 개발", "Tech Stack: React.js, Redux, React Native, Node.js, Express.js"],
            },
            {
                title: "COSMOS PMS",
                description: "에이비 프로젝트관리 시스템",
                whatdidido: ["기간: 2023.08 - 진행중", "MUI를 이용한 페이지 작업", "Node 서버 API 작업", "Tech Stack: React.js, Redux, Node.js, Express.js"],
            },
            {
                title: "한림기계",
                description: "CRM & MES",
                whatdidido: ["기간: 2025.05 - 2025.12", "영림원소프트랩 Flexudio tool을 이용한 웹 개발", "API 서버킷 개발", "SQL Server SP 개발", "Tech Stack: Node.js, Express.js, SQL Server"],
            },
            {
                title: "오공티에스",
                description: "주문관리시스템",
                whatdidido: ["기간: 2025.02 - 2025.04", "영림원소프트랩 Flexudio tool을 이용한 웹 개발", "MySQL SP 개발", "Tech Stack: Node.js, Express.js, MySQL"],
            },
            {
                title: "여의도 순복음교회",
                description: "교회 모바일 앱",
                whatdidido: ["기간: 2023.12 - 2024.06", "영림원소프트랩 Flexudio tool을 이용한 웹 개발", "SQL Server SP 개발", "Tech Stack: SQL Server"],
            },
            {
                title: "FnBlock 외주 프로젝트",
                description: "삼양인터네셔날 휴엔케어 테블릿 앱",
                whatdidido: ["기간: 2023.09 - 2023.11", "MUI를 이용한 페이지 작업", "MSSQL SP 작업", "Tech Stack: React.js, React Native, Redux"],
            },
        ],
    },
    {
        companyName: "프리것버드",
        companySiteUrl: "https://ict.fgb.ai",
        description: "아웃소싱 외주 전문 개발사",
        position: "Frontend Developer",
        period: "2020.04 - 2023.03",
        summaries: ["Gatsby.js 보일러 플레이트 개발", "외주 프로젝트 개발"],
        projects: [
            {
                title: "온리버디",
                description: "반려동물 용품 쇼핑몰",
                whatdidido: [
                    "사용자 웹 / 통합관리자 웹 / 벤더관리자 웹 개발",
                    "웹 페이지 UI 작업 & API 연동 작업",
                    "SNS로그인 기능 작업 (카카오, 네이버, 구글, 애플)",
                    "CREMA 리뷰 위젯 연동 작업",
                    "PASS 본인 인증 연동 작업",
                    "Tech Stack: React.js, Next.js, Redux",
                ],
            },
            {
                title: "미미마켓",
                description: "지역기반 소상공인 상점 플랫폼",
                whatdidido: [
                    "사용자 웹앱 / 상점주 웹앱 / 관리자 웹 개발",
                    "웹 페이지 UI 작업 & API 연동 작업",
                    "웹뷰와 웹페이지간 데이터 통신 작업 (SNS로그인 정보, 위치정보 등)",
                    "FCM push notification 기능 구현",
                    "SNS로그인 기능 작업 (카카오, 네이버, 애플)",
                    "Teck Stack:  React.js, Next.js, Redux, React Native (Webview)",
                ],
            },
        ],
    },
];

export const sideProjects: SideProject[] = [
    {
        title: "몽슐랭",
        links: {
            demo: "https://mon.hyunsooshin.com",
            github: "",
            android: "",
            ios: "",
        },
        subject: "먹어 본 식당을 비교해 내 이름으로 만드는 맛집 순위 가이드",
        img: "/images/monshulang.png",
        descriptionList: [
            "개인 프로젝트",
            "기간 : 2026.12 - 진행중",
            "Claude Code를 활용한 개발",
            "pnpm + Turborepo 모노레포로 사용자웹 / 관리자웹 / 앱을 분리하고 공통 패키지 공유",
            "이진 탐색 방식의 식당 비교로 순위를 정하고 점수와 1~3스타를 자동 계산",
            "Google Maps / Places API를 이용한 식당 검색 및 지도 표시",
            "가입 없이 볼 수 있는 가이드 공유 링크와 공유 이미지 카드 개발",
            "WebView 기반 앱에 네이티브 지도를 결합하고 웹 / 앱 간 데이터 통신 작업",
            "PWA 적용 및 웹 / 앱 푸시 알림",
            "Tech Stack : Next.js / React Native (Expo) / Supabase / Drizzle ORM / Better Auth / MUI / Vercel",
        ],
    },
    {
        title: "꽉채워달려",
        links: {
            demo: "https://fullstride.hyunsooshin.com",
            github: "",
            android: "",
            ios: "",
        },
        subject: "러닝 중 전방 보행 신호등의 상태와 잔여시간을 알려주는 도시 러너용 러닝 앱",
        img: "/images/fullstride.png",
        descriptionList: [
            "개인 프로젝트",
            "기간 : 2026.10 - 진행중",
            "Claude Code를 활용한 개발",
            "공공데이터 신호등 실시간 정보를 이용한 전방 교차로 보행 신호 안내",
            "MapLibre + OSM 기반 지도와 pgRouting을 이용한 보행로 코스 그리기",
            "Supabase를 이용한 카카오 / 구글 로그인 및 DB 처리",
            "Cloudflare Workers를 이용한 웹 / 관리자 페이지 배포",
            "Tech Stack : React Native (Expo) / Supabase / MapLibre / Cloudflare Workers",
        ],
    },
    {
        title: "ATeaM",
        links: {
            demo: "https://ateam.hyunsooshin.com",
            github: "",
            android: "",
            ios: "",
        },
        subject: "축구/풋살 팀 운영 플랫폼 서비스",
        img: "/images/ateam.png",
        descriptionList: [
            "개인 프로젝트",
            "기간 : 2026.10 - 진행중",
            "Claude Code를 활용한 개발",
            "npm workspaces 모노레포로 사용자웹 / 관리자웹을 분리해 별도 도메인으로 운영",
            "팀장 / 운영진 / 팀원 역할과 팀별 기능 스위치를 Supabase RLS로 DB 레벨에서 권한 처리",
            "참석 응답, 스쿼드, 경기 기록, 공지 등 팀 운영 기능 개발",
            "이메일 / 카카오 로그인, Resend를 이용한 인증 메일 발송",
            "PWA 적용 및 Firebase Cloud Messaging을 이용한 푸시 알림",
            "Gemini를 이용한 유튜브 경기 영상 분석 기능 (Beta)",
            "MUI 기반 디자인 시스템과 다크모드 적용",
            "Tech Stack : Next.js / Supabase / MUI / FCM / Resend / Vercel",
        ],
    },
    {
        title: "ch.ch.chae",
        links: {
            demo: "https://chae.hyunsooshin.com",
            github: "",
            android: "https://play.google.com/store/apps/details?id=com.app_mom",
            ios: "",
        },
        subject: "심플한 음악 플레이어",
        img: "/images/chae.png",
        descriptionList: [
            "개인 프로젝트",
            "기간 : 2023.11 - 진행중",
            "WebView 기반 앱 개발",
            "PWA 기능 적용",
            "웹, 앱 미디어 재생 플레이어 각각 개발 (NPM 패키지 사용)",
            "웹뷰와 웹페이지간 데이터 통신 작업 (음악 재생 관련)",
            "Google PlayStore 배포",
            "Tech Stack : Next.js / React Native",
        ],
    },
    {
        title: "ZIORPARK",
        links: {
            demo: "https://zior.hyunsooshin.com",
            github: "https://github.com/HYUNSOOSHIN/pepsi-man",
            android: "",
            ios: "",
        },
        subject: "가수/래퍼 ZIORPARK 사이트",
        img: "/images/zior.png",
        descriptionList: [
            "개인 프로젝트",
            "기간 : 2020.11 - 2022.06",
            "Media Query를 이용한 반응형 웹 구현",
            "Styled Components를 이용한 다크모드 기능 적용",
            "페이지 내 컨텐츠 관리를 위한 관리자 모드 개발",
            "Firebase를 이용한 사용자 인증 / 실시간 데이터베이스 적용",
            "Tech Stack : React.js / Redux / FireBase (Authentication, FireStore, Storage)",
        ],
    },
];
