(() => {
  const additions = {
    greeting: [
      ['你们','nǐ men','Các bạn','你们好，欢迎来我们学校。','Chào các bạn, chào mừng đến trường chúng tôi.'],
      ['早上好','zǎo shang hǎo','Chào buổi sáng','老师，早上好！','Em chào thầy/cô buổi sáng ạ!'],
      ['晚上好','wǎn shang hǎo','Chào buổi tối','大家晚上好！','Chào buổi tối mọi người!'],
      ['欢迎','huān yíng','Chào mừng','欢迎你来我家。','Chào mừng bạn đến nhà tôi.'],
      ['请问','qǐng wèn','Xin hỏi','请问，地铁站在哪里？','Xin hỏi, ga tàu điện ngầm ở đâu?'],
      ['姓','xìng','Họ','你姓什么？','Bạn họ gì?'],
      ['回答','huí dá','Trả lời','请回答这个问题。','Hãy trả lời câu hỏi này.'],
      ['见面','jiàn miàn','Gặp mặt','很高兴和你见面。','Rất vui được gặp bạn.'],
      ['高兴','gāo xìng','Vui / vui mừng','今天见到你很高兴。','Hôm nay gặp bạn tôi rất vui.'],
      ['请进','qǐng jìn','Mời vào','外面很冷，请进！','Bên ngoài lạnh lắm, mời vào!']
    ],
    people: [
      ['先生','xiān sheng','Ông / ngài','李先生是我的老师。','Ông Lý là giáo viên của tôi.'],
      ['女士','nǚ shì','Bà / cô (lịch sự)','王女士在这里工作。','Bà Vương làm việc ở đây.'],
      ['儿子','ér zi','Con trai','他儿子今年五岁。','Con trai anh ấy năm nay năm tuổi.'],
      ['女儿','nǚ ér','Con gái','她女儿喜欢看书。','Con gái cô ấy thích đọc sách.'],
      ['孩子','hái zi','Trẻ em / con','这个孩子很可爱。','Đứa trẻ này rất đáng yêu.'],
      ['同学','tóng xué','Bạn học','她是我的同学。','Cô ấy là bạn học của tôi.'],
      ['医生','yī shēng','Bác sĩ','我想去看医生。','Tôi muốn đi khám bác sĩ.'],
      ['经理','jīng lǐ','Quản lý','经理现在在公司。','Quản lý hiện đang ở công ty.'],
      ['中国人','zhōng guó rén','Người Trung Quốc','他是中国人。','Anh ấy là người Trung Quốc.'],
      ['越南人','yuè nán rén','Người Việt Nam','我是越南人。','Tôi là người Việt Nam.']
    ],
    numbers: [
      ['四','sì','Bốn','我有四本书。','Tôi có bốn quyển sách.'],['五','wǔ','Năm','现在五点。','Bây giờ là năm giờ.'],
      ['六','liù','Sáu','我们六点见面。','Chúng ta gặp nhau lúc sáu giờ.'],['七','qī','Bảy','今天星期七。','Hôm nay là Chủ nhật.'],
      ['八','bā','Tám','我八点去学校。','Tôi đến trường lúc tám giờ.'],['九','jiǔ','Chín','她九岁。','Cô ấy chín tuổi.'],
      ['百','bǎi','Trăm','这个苹果三百块。','Quả táo này giá ba trăm tệ.'],['年','nián','Năm','我学习中文一年了。','Tôi học tiếng Trung được một năm rồi.'],
      ['月','yuè','Tháng','我五月去北京。','Tháng Năm tôi đi Bắc Kinh.'],['星期','xīng qī','Tuần / thứ','你星期几有时间？','Thứ mấy bạn có thời gian?']
    ],
    food: [
      ['鸡蛋','jī dàn','Trứng gà','早饭我吃鸡蛋。','Bữa sáng tôi ăn trứng.'],['牛奶','niú nǎi','Sữa bò','她早上喝牛奶。','Buổi sáng cô ấy uống sữa.'],
      ['水果','shuǐ guǒ','Trái cây','多吃水果对身体好。','Ăn nhiều trái cây tốt cho sức khỏe.'],['菜','cài','Rau / món ăn','这个菜很好吃。','Món này rất ngon.'],
      ['肉','ròu','Thịt','我不吃肉。','Tôi không ăn thịt.'],['早饭','zǎo fàn','Bữa sáng','你吃早饭了吗？','Bạn ăn sáng chưa?'],
      ['午饭','wǔ fàn','Bữa trưa','我们一起吃午饭吧。','Chúng ta cùng ăn trưa nhé.'],['晚饭','wǎn fàn','Bữa tối','妈妈正在做晚饭。','Mẹ đang nấu bữa tối.'],
      ['好喝','hǎo hē','Ngon (đồ uống)','这杯茶很好喝。','Cốc trà này rất ngon.'],['饿','è','Đói','我有点儿饿了。','Tôi hơi đói rồi.']
    ],
    places: [
      ['医院','yī yuàn','Bệnh viện','医院在银行旁边。','Bệnh viện ở cạnh ngân hàng.'],['银行','yín háng','Ngân hàng','银行几点关门？','Ngân hàng mấy giờ đóng cửa?'],
      ['机场','jī chǎng','Sân bay','我们去机场接朋友。','Chúng tôi ra sân bay đón bạn.'],['火车站','huǒ chē zhàn','Ga tàu hỏa','火车站在哪里？','Ga tàu hỏa ở đâu?'],
      ['公共汽车','gōng gòng qì chē','Xe buýt','我坐公共汽车去公司。','Tôi đi xe buýt đến công ty.'],['出租车','chū zū chē','Taxi','我们坐出租车去吧。','Chúng ta đi taxi nhé.'],
      ['左边','zuǒ biān','Bên trái','商店在左边。','Cửa hàng ở bên trái.'],['右边','yòu biān','Bên phải','银行在右边。','Ngân hàng ở bên phải.'],
      ['前面','qián miàn','Phía trước','学校在前面。','Trường học ở phía trước.'],['后面','hòu miàn','Phía sau','我的家在学校后面。','Nhà tôi ở phía sau trường học.']
    ],
    verbs: [
      ['休息','xiū xi','Nghỉ ngơi','我们休息十分钟。','Chúng ta nghỉ mười phút.'],['走','zǒu','Đi bộ / rời đi','我走路去学校。','Tôi đi bộ đến trường.'],
      ['回','huí','Trở về','我晚上回家。','Buổi tối tôi về nhà.'],['开','kāi','Mở / lái','请开门。','Làm ơn mở cửa.'],
      ['关','guān','Đóng / tắt','请关窗户。','Làm ơn đóng cửa sổ.'],['做饭','zuò fàn','Nấu ăn','爸爸在家做饭。','Bố đang nấu ăn ở nhà.'],
      ['运动','yùn dòng','Vận động / thể thao','我每天运动。','Tôi tập thể dục mỗi ngày.'],['说话','shuō huà','Nói chuyện','请慢一点儿说话。','Xin hãy nói chậm hơn một chút.'],
      ['帮助','bāng zhù','Giúp đỡ','谢谢你帮助我。','Cảm ơn bạn đã giúp tôi.'],['需要','xū yào','Cần','你需要什么？','Bạn cần gì?']
    ],
    describing: [
      ['忙','máng','Bận','你今天忙不忙？','Hôm nay bạn có bận không?'],['新','xīn','Mới','这是我的新手机。','Đây là điện thoại mới của tôi.'],
      ['旧','jiù','Cũ','这本书有一点儿旧。','Quyển sách này hơi cũ.'],['快','kuài','Nhanh','请说快一点儿。','Xin hãy nói nhanh hơn một chút.'],
      ['慢','màn','Chậm','他说得很慢。','Anh ấy nói rất chậm.'],['累','lèi','Mệt','我今天很累。','Hôm nay tôi rất mệt.'],
      ['真','zhēn','Thật / rất','这个地方真漂亮。','Nơi này thật đẹp.'],['可能','kě néng','Có thể / có lẽ','他可能在家。','Có lẽ anh ấy đang ở nhà.'],
      ['舒服','shū fu','Thoải mái / dễ chịu','这个房间很舒服。','Căn phòng này rất dễ chịu.'],['高','gāo','Cao','那座山很高。','Ngọn núi kia rất cao.']
    ],
    questions: [
      ['正在','zhèng zài','Đang (nhấn mạnh hành động)','我正在学习中文。','Tôi đang học tiếng Trung.'],['还有','hái yǒu','Còn / vẫn còn','还有一个问题。','Còn một câu hỏi nữa.'],
      ['因为','yīn wèi','Bởi vì','因为下雨，我不去。','Vì trời mưa nên tôi không đi.'],['所以','suǒ yǐ','Cho nên','今天很冷，所以我在家。','Hôm nay rất lạnh nên tôi ở nhà.'],
      ['但是','dàn shì','Nhưng','我喜欢茶，但是不喜欢咖啡。','Tôi thích trà nhưng không thích cà phê.'],['和','hé','Và','我和朋友去吃饭。','Tôi và bạn đi ăn.'],
      ['怎么样','zěn me yàng','Thế nào','你的中文怎么样？','Tiếng Trung của bạn thế nào?'],['什么时候','shén me shí hou','Khi nào','你什么时候回家？','Khi nào bạn về nhà?'],
      ['可以','kě yǐ','Có thể / được phép','我可以坐这里吗？','Tôi có thể ngồi đây không?'],['要不要','yào bú yào','Có muốn… không?','你要不要喝水？','Bạn có muốn uống nước không?']
    ]
  };
  let nextId = window.COURSE.units.flatMap(unit => unit.words).length;
  for (const unit of window.COURSE.units) {
    for (const [han, py, vi, example, translation] of additions[unit.id] || []) {
      unit.words.push({id:`w${++nextId}`,han,py,vi,unit:unit.id,example,translation});
    }
  }
})();
