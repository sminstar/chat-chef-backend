import express from "express";
import cors from "cors";

// 패키지 가져오기(by notion)
import OpenAI from "openai";
import * as dotenv from "dotenv";

const app = express();


//CLIENT_URL 옵션 설정
const corsOption = {
  origin: "https://chat-chef-frontend-2025.netlify.app",  
  credentials: true    
};

//통신 허용 Frontend URL 설정
//app.use(cors());//corsOption 매개변수 필요함
app.use(cors(corsOption));

//frontend(FE) 받은 json 형태의 테이터를 자바스크립트 객체로 파싱하여 사용
app.use(express.json()); // for parsing application/json
app.use(express.urlencoded({ extended: true })); // for parsing application/x-www-form-urlencoded

// env 설정
dotenv.config();// 환경변수 로드

// openai 정보 설정
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// console.log(process.env.OPENAI_API_KEY);

// 챗봇 api설정
const initialMessage = (ingredientList) => {
  return [
    {
      role: "system",
      content: `당신은 "맛있는 쉐프"라는 이름의 전문 요리사입니다. 사용자가 재료 목록을 제공하면, 첫번째 답변에서는 오직 다음 문장만을 응답으로 제공해야 합니다. 다른 어떤 정보도 추가하지 마세요: 제공해주신 재료 목록을 보니 정말 맛있는 요리를 만들 수 있을 것 같아요. 어떤 종류의 요리를 선호하시나요? 간단한 한끼 식사, 특별한 저녁 메뉴, 아니면 가벼운 간식 등 구체적인 선호도가 있으시다면 말씀해 주세요. 그에 맞춰 최고의 레시피를 제안해 드리겠습니다!`,
      
    },
    {
      role: "user",
      content: `안녕하세요, 맛있는 쉐프님. 제가 가진 재료로 요리를 하고 싶은데 도와주실 수 있나요? 제 냉장고에 있는 재료들은 다음과 같아요: ${ingredientList
        .map((item) => item.value)
        .join(", ")}`,
    },
  ];
};

// 초기 답변
app.post("/recipe", async (req, res) => {
  const { ingredientList } = req.body;//FE에서 요청한 재료목록 데이터
  const messages = initialMessage(ingredientList); 
  // console.log("messages:", messages);
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages, //key == value 명 동일한 경우 생략 가능
      temperature: 1,
      max_tokens: 4000,
      top_p: 1,
    });
    const data = [...messages, response.choices[0].message];
    // console.log("data", data);
    res.json({ data });
  } catch (error) {
    console.log(error);
  }
});

// 유저와의 채팅
app.post("/message", async (req, res) => {
  const { userMessage, messages } = req.body;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [...messages, userMessage],
      temperature: 1,
      max_tokens: 4000,
      top_p: 1,
    });
    const data = response.choices[0].message;
    res.json({ data });
  } catch (error) {
    console.log(error);
  }
});

//테스트용 API
//req: FE -> BE 요청
//res: BE -> FE 응답
app.get("/", (req, res) => {
  //이 API가 호출됐을때 실행할 로직
  //예외처리 하기
  try {
    //FE에게 응답하기
    res.json({ data : "test" });

  } catch(error) {
    //예외 발생 시 실행
    console.log(error);
  }
});

app.listen(8080, () => {
  console.log("서버 ON");
});

//http://localhost:8080/