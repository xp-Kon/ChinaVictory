/* 《一条路，走到百年》—— 数据层
 * 时间轴节点、百秒百年分镜脚本、寄语墙种子数据
 */
window.CV_DATA = {
  meta: {
    title: '一条路，走到百年',
    subtitle: '1927—2027 · 中国人民解放军建军100周年主题交互作品',
    track: '数智新技艺',
    deadline: '2027-01-03'
  },

  /* ============ A. 交互时间轴长卷 ============ */
  nodes: [
    {
      id: 'n1',
      no: '01',
      year: '1927',
      dateLabel: '1927.08.01',
      tag: '军旗升起',
      title: '南昌城头 一声枪响',
      text: '1927年8月1日，南昌起义打响了武装反抗国民党反动派的第一枪，标志着中国共产党独立领导革命战争、创建人民军队和武装夺取政权的开端。从此，“八一”成为人民军队的光辉标志。',
      keywords: ['南昌起义', '人民军队诞生', '八一'],
      art: 'nanchang',
      photo: { src: 'assets/photos/01-zhou-enlai-1927.jpg', role: '历史资料照片', alt: '周恩来（1927年）——南昌起义主要领导人之一', caption: '周恩来（1927年）——南昌起义主要领导人之一（历史资料照片）', artist: '佚名（1927年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zhou_Enlai_1927.jpg' },
      gallery: [
        { src: 'assets/photos/01-zhou-enlai-1927.jpg', role: '历史资料照片', alt: '周恩来（1927年）——南昌起义主要领导人之一', caption: '周恩来（1927年）——南昌起义主要领导人之一（历史资料照片）', artist: '佚名（1927年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zhou_Enlai_1927.jpg' },
        { src: 'assets/photos/01-ye-ting.jpg', role: '历史资料照片', alt: '叶挺（抗日战争时期任新四军军长）——南昌起义主要领导人之一', caption: '叶挺——南昌起义主要领导人之一，抗日战争时期任新四军军长（历史资料照片）', artist: '佚名（20世纪30—40年代）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ye_Ting.jpg' },
        { src: 'assets/photos/01-he-long-1955.jpg', role: '历史资料照片', alt: '贺龙（1955年）——南昌起义主要领导人之一', caption: '贺龙（1955年）——南昌起义主要领导人之一（历史资料照片）', artist: '林扬 / 《解放军画报》（1955年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:He_Long.jpg' },
        { src: 'assets/photos/01-nanchang.jpg', role: '实景影像', place: '南昌八一起义纪念馆', alt: '南昌八一起义纪念馆（原江西大旅社）外景', caption: '南昌八一起义纪念馆（原江西大旅社）——南昌起义总指挥部旧址', artist: 'Zhangzhugang', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nanchang_Bayi_Qiyi_Jinianguan_20120712-03.jpg' },
        { src: 'assets/photos/01-nanchang-tower.jpg', role: '实景影像', place: '八一广场', alt: '南昌八一广场与八一南昌起义纪念塔', caption: '八一广场与八一南昌起义纪念塔——军旗升起的地方', artist: 'Zhangzhugang', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nanchang_Bayi_Guangchang_20120723-03.jpg' },
        { src: 'assets/photos/01-nanchang-tower-2.jpg', role: '实景影像', place: '八一南昌起义纪念塔', alt: '八一南昌起义纪念塔', caption: '八一南昌起义纪念塔，塔顶镌刻“八一”军徽', artist: 'Zhangzhugang', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nanchang_Bayi_Guangchang_20120723-20.jpg' }
      ],
      film: { start: 0, end: 11, year: '1927', title: '星火', caption: '1927年8月1日，南昌城头一声枪响，人民军队从此诞生。' }
    },
    {
      id: 'n2',
      no: '02',
      year: '1927',
      dateLabel: '1927.09',
      tag: '支部建在连上',
      title: '三湾改编 党指挥枪',
      text: '秋收起义受挫后，部队在江西永新三湾村进行改编：缩编队伍、将党的支部建在连上、成立各级士兵委员会、实行民主管理。党对军队的领导，从此在基层扎下根来。',
      keywords: ['三湾改编', '支部建在连上', '官兵平等'],
      art: 'sanwan',
      photo: { src: 'assets/photos/02-mao1927.jpg', role: '历史资料照片', alt: '1927年的毛泽东（历史照片）', caption: '1927年的毛泽东（历史资料照片）', artist: '佚名（1927年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mao1927.jpg' },
      gallery: [
        { src: 'assets/photos/02-mao1927.jpg', role: '历史资料照片', alt: '1927年的毛泽东（历史照片）', caption: '1927年的毛泽东（历史资料照片）', artist: '佚名（1927年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mao1927.jpg' },
        { src: 'assets/photos/02-qiushou-uprising-1927.jpg', role: '历史资料照片', place: '延安', alt: '参加1927年秋收起义的部分同志1937年9月在延安合影', caption: '参加1927年秋收起义的部分同志1937年9月在延安合影，后排左三为毛泽东（历史资料照片）', artist: '佚名（1937年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1927_Autumn_Harvest_Riot_participants.jpg' },
        { src: 'assets/photos/02-zhu-de-1955.jpg', role: '历史资料照片', alt: '朱德（1955年）——率部上井冈山与毛泽东会师', caption: '朱德（1955年）——率部上井冈山与毛泽东会师（历史资料照片）', artist: '齐观山 / 新华社（1955年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zhu_De.jpg' },
        { src: 'assets/photos/02-sanwan.jpg', role: '实景影像', place: '井冈山五指峰', alt: '井冈山五指峰远眺', caption: '井冈山五指峰——三湾改编后，工农革命军引兵井冈，创建第一个农村革命根据地', artist: 'N509FZ', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wuzhi_Peak,_Jinggangshan_(20250124122509).jpg' },
        { src: 'assets/photos/02-longjiang.jpg', role: '实景影像', place: '龙江书院', alt: '井冈山龙江书院', caption: '龙江书院——1928年朱毛两军会师与红军军官教导队旧址', artist: 'N509FZ', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Longjiang_Academy_(20250123151937).jpg' },
        { src: 'assets/photos/02-wenjiashi.jpg', role: '实景影像', place: '文家市会师旧址', alt: '秋收起义文家市会师旧址', caption: '秋收起义文家市会师旧址（湖南浏阳）——起义部队由此转向农村', artist: 'Huangdan2060', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Site_of_Joining_Forces_in_Wenjiashi_of_Autumn_Harvest_Uprising_008.jpg' }
      ],
      film: { start: 11, end: 22, year: '1927', title: '扎根', caption: '支部建在连上，党对军队的绝对领导在基层扎根。' }
    },
    {
      id: 'n3',
      no: '03',
      year: '1929',
      dateLabel: '1929.12',
      tag: '思想建党 政治建军',
      title: '古田会议 定向领航',
      text: '1929年12月，红四军党的第九次代表大会在福建上杭古田召开。会议确立了思想建党、政治建军的原则，回答了“建设一支什么样的军队、怎样建设军队”的根本问题。',
      keywords: ['古田会议', '思想建党', '政治建军'],
      art: 'gutian',
      photo: { src: 'assets/photos/03-poster.jpg', role: '文献文物', alt: '红四军政治教育宣传画（复制件）', caption: '红四军政治教育宣传画（复制件）——古田会议决议在部队中的传播', artist: '原作者不详（复制件收藏陈列：龙门县红四师休整地学习教育中心）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:%E5%85%B3%E4%BA%8E%E7%BA%A0%E6%AD%A3%E5%85%9A%E5%86%85%E7%9A%84%E9%94%99%E8%AF%AF%E6%80%9D%E6%83%B3%E5%AE%A3%E4%BC%A0%E7%94%BB.jpg' },
      gallery: [
        { src: 'assets/photos/03-poster.jpg', role: '文献文物', alt: '红四军政治教育宣传画（复制件）', caption: '红四军政治教育宣传画（复制件）——古田会议决议在部队中的传播', artist: '原作者不详（复制件收藏陈列：龙门县红四师休整地学习教育中心）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:%E5%85%B3%E4%BA%8E%E7%BA%A0%E6%AD%A3%E5%85%9A%E5%86%85%E7%9A%84%E9%94%99%E8%AF%AF%E6%80%9D%E6%83%B3%E5%AE%A3%E4%BC%A0%E7%94%BB.jpg' },
        { src: 'assets/photos/03-gutian.jpg', role: '实景影像', place: '古田会议会址', alt: '古田会议会址外景', caption: '古田会议会址（福建上杭古田）——思想建党、政治建军原则在这里确立', artist: 'Zhangzhugang', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shanghang_Gutian_Huiyi_Huizhi_2013.10.07_16-06-42.jpg' }
      ],
      film: { start: 22, end: 33, year: '1929', title: '定向', caption: '思想建党、政治建军，古田会议指明了人民军队的前进方向。' }
    },
    {
      id: 'n10',
      no: '04',
      year: '1931',
      dateLabel: '1931.11',
      tag: '红色政权',
      title: '瑞金建政 星火燎原',
      text: '1931年11月7日至20日，中华苏维埃第一次全国代表大会在江西瑞金叶坪召开，宣告中华苏维埃共和国临时中央政府成立。中国共产党在局部地区开始执政实践，红军和苏维埃政权在反“围剿”斗争中不断发展壮大，为革命根据地建设和人民政权积累了宝贵经验。',
      keywords: ['中华苏维埃共和国', '瑞金', '土地革命'],
      art: 'soviet',
      photo: { src: 'assets/photos/10-ruijin-parade.jpg', role: '历史资料照片', place: '瑞金叶坪', alt: '1931年11月中华苏维埃共和国临时中央政府成立阅兵仪式（历史照片）', caption: '1931年11月7日，中华苏维埃共和国临时中央政府在江西瑞金成立并举行阅兵仪式（历史资料照片）', artist: '中华苏维埃共和国（1931年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1931_military_parade_of_formation_of_Chinese_Soviet_Republic.jpg' },
      gallery: [
        { src: 'assets/photos/10-ruijin-parade.jpg', role: '历史资料照片', place: '瑞金叶坪', alt: '1931年11月中华苏维埃共和国临时中央政府成立阅兵仪式（历史照片）', caption: '1931年11月7日，中华苏维埃共和国临时中央政府在江西瑞金成立并举行阅兵仪式（历史资料照片）', artist: '中华苏维埃共和国（1931年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1931_military_parade_of_formation_of_Chinese_Soviet_Republic.jpg' },
        { src: 'assets/photos/10-soviet-note.jpg', role: '文献文物', place: '瑞金', alt: '中华苏维埃共和国国家银行发行的一元纸币', caption: '中华苏维埃共和国国家银行发行的一元纸币（20世纪30年代初）', artist: '中华苏维埃共和国国家银行', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_Soviet_Republic.jpg' },
        { src: 'assets/photos/10-ruijin-site.jpg', role: '实景影像', place: '瑞金沙洲坝', alt: '瑞金沙洲坝革命旧址——中华苏维埃共和国中央执行委员会旧址', caption: '瑞金沙洲坝革命旧址——中华苏维埃共和国中央执行委员会、中央人民委员会旧址', artist: 'Zhangzhugang', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ruijin_Shazhouba_Geming_Jiuzhi_2014.05.30_16-23-52.jpg' },
        { src: 'assets/photos/10-ruijin-site-2.jpg', role: '实景影像', place: '瑞金沙洲坝', alt: '瑞金沙洲坝革命旧址——中央审计委员会等旧址', caption: '瑞金沙洲坝革命旧址——中央审计委员会、内务人民委员部、中央粮食人民委员部旧址', artist: 'Zhangzhugang', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ruijin_Shazhouba_Geming_Jiuzhi_2014.05.30_16-39-34.jpg' }
      ]
    },
    {
      id: 'n4',
      no: '05',
      year: '1934—1936',
      dateLabel: '1934.10—1936.10',
      tag: '二万五千里',
      title: '万里长征 信念如炬',
      text: '中央红军从江西于都出发，历经湘江血战、遵义会议、四渡赤水、爬雪山、过草地，纵横十余省，行程二万五千里。1936年10月，红军三大主力胜利会师，创造了人类历史上的伟大奇迹。',
      keywords: ['长征', '遵义会议', '三大主力会师'],
      art: 'changzheng',
      photo: { src: 'assets/photos/04-red-army-1930s.jpg', role: '历史资料照片', alt: '中国工农红军战士合影（20世纪30年代）', caption: '中国工农红军战士合影（20世纪30年代·历史资料照片）', artist: '中华苏维埃共和国（20世纪30年代）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red_Army_2.jpg' },
      gallery: [
        { src: 'assets/photos/04-red-army-1930s.jpg', role: '历史资料照片', alt: '中国工农红军战士合影（20世纪30年代）', caption: '中国工农红军战士合影（20世纪30年代·历史资料照片）', artist: '中华苏维埃共和国（20世纪30年代）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red_Army_2.jpg' },
        { src: 'assets/photos/04-long-march-1930s.jpg', role: '历史资料照片', alt: '长征途中红军干部向部队讲话（20世纪30年代）', caption: '长征途中红军干部向部队讲话（20世纪30年代·历史资料照片）', artist: '佚名（20世纪30年代）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Long-march.jpg' },
        { src: 'assets/photos/04-red-together-1935.jpg', role: '历史资料照片', alt: '1935年6月，红一方面军与红四方面军在四川西部胜利会师', caption: '1935年6月，红一方面军与红四方面军在四川西部胜利会师；右图为红四方面军在长征路上刻在石碑上的标语（历史资料照片）', artist: '佚名（1935年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red-together.jpg' },
        { src: 'assets/photos/04-jiajinshan-1935.jpg', role: '历史资料照片', alt: '1935年6月，红军长征翻越夹金山', caption: '1935年6月，红军长征翻越夹金山（历史资料照片）', artist: '《人民画报》（1967年刊载）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1967-10_红军时期夹金山.jpg' },
        { src: 'assets/photos/04-changzheng.jpg', role: '实景影像', place: '泸定桥', alt: '泸定桥铁索桥与河谷', caption: '泸定桥（四川泸定）——1935年5月，红军飞夺泸定桥', artist: 'Rolf Müller', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Luding_bridge.jpg' },
        { src: 'assets/photos/04-zunyi.jpg', role: '实景影像', place: '遵义会议会址', alt: '遵义会议会址', caption: '遵义会议会址（贵州遵义）——1935年1月，遵义会议在此召开', artist: '小小新手', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:ZunyiMeeting.jpg' },
        { src: 'assets/photos/04-loushan.jpg', role: '实景影像', place: '娄山关战斗遗址', alt: '娄山关红军战斗遗址', caption: '娄山关红军战斗遗址（贵州遵义）——红军血战娄山关', artist: 'xue siyang (df45086)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:%E5%A8%84%E5%B1%B1%E5%85%B3%E7%BA%A2%E5%86%9B%E6%88%98%E6%96%97%E9%81%97%E5%9D%80_20140809-A.jpg' },
        { src: 'assets/photos/04-chishui.jpg', role: '实景影像', place: '四渡赤水纪念馆', alt: '四渡赤水纪念馆', caption: '四渡赤水纪念馆（贵州习水土城）', artist: 'N509FZ', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Memorial_Hall_of_Red_Army_Crossing_Chisui_River_Four_Times_(20260206151449).jpg' }
      ],
      film: { start: 33, end: 46, year: '1934—1936', title: '远征', caption: '二万五千里长征，理想信念点燃不灭的火炬。' }
    },
    {
      id: 'n5',
      no: '06',
      year: '1937—1945',
      dateLabel: '1937—1945',
      tag: '中流砥柱',
      title: '浴血抗战 山河不屈',
      text: '全面抗战爆发后，八路军、新四军深入敌后，开辟广大抗日根据地。平型关大捷打破“日军不可战胜”的神话，百团大战振奋全国军民信心。十四年抗战，人民军队是中华民族抗战的中流砥柱。',
      keywords: ['平型关大捷', '百团大战', '抗战胜利'],
      art: 'kangzhan',
      photo: { src: 'assets/photos/05-tianhan-nieer.jpg', role: '历史资料照片', alt: '田汉（右）与聂耳（左），1933年', caption: '《义勇军进行曲》词作者田汉（右）与曲作者聂耳（左），1933年（历史资料照片）', artist: '佚名（1933年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tian_Han_and_Nie_Er.jpg' },
      gallery: [
        { src: 'assets/photos/05-tianhan-nieer.jpg', role: '历史资料照片', alt: '田汉（右）与聂耳（左），1933年', caption: '《义勇军进行曲》词作者田汉（右）与曲作者聂耳（左），1933年（历史资料照片）', artist: '佚名（1933年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tian_Han_and_Nie_Er.jpg' },
        { src: 'assets/photos/05-wanping.jpg', role: '历史资料照片', alt: '奔赴战斗岗位的宛平城守军士兵（1937年历史照片）', caption: '奔赴战斗岗位的宛平城守军士兵（1937年·历史资料照片）', artist: '佚名（1937年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_Soldier_Went_Out_of_Wanping.jpg' },
        { src: 'assets/photos/05-29army.jpg', role: '历史资料照片', alt: '第29军将士抗击日军（1937年历史照片）', caption: '第29军将士坚守阵地，抗击日军（1937年·历史资料照片）', artist: '佚名（1937年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Army_29_Fighting_1937.jpg' },
        { src: 'assets/photos/05-greatwall.jpg', role: '历史资料照片', alt: '八路军在浮图峪长城战斗（沙飞摄，1938年）', caption: '八路军转战长城浮图峪（沙飞 摄，1938年·历史资料照片）', artist: '沙飞（1938年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Eighth_Route_Army_fighting_on_Futuyu_Great_Wall,_1938.jpg' },
        { src: 'assets/photos/05-baituan.jpg', role: '历史资料照片', alt: '百团大战：八路军攻克娘子关（1940年历史照片）', caption: '百团大战——八路军攻克娘子关（1940年·历史资料照片）', artist: '佚名（1940年，新华社《军事世界》翻印）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hundred_Regiments_Offensive_1940.jpg' },
        { src: 'assets/photos/05-kangzhan.jpg', role: '实景影像', place: '卢沟桥', alt: '北京卢沟桥与永定河', caption: '卢沟桥（北京丰台）——1937年七七事变爆发地，全民族抗战由此开始', artist: 'Fanghong', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lugouqiao2.jpg' }
      ],
      film: { start: 46, end: 58, year: '1937—1945', title: '砥柱', caption: '十四年浴血抗战，人民军队是中华民族的中流砥柱。' }
    },
    {
      id: 'n6',
      no: '07',
      year: '1949',
      dateLabel: '1946—1949',
      tag: '开国大典',
      title: '解放全中国 换了人间',
      text: '解放战争中，人民解放军浴血奋战，辽沈、淮海、平津三大战役奠定胜局。“打过长江去，解放全中国”，1949年10月1日，五星红旗在天安门广场冉冉升起，中国人民从此站起来了。',
      keywords: ['三大战役', '渡江战役', '开国大典'],
      art: 'kaiguo',
      photo: { src: 'assets/photos/06-beiping.jpg', role: '历史资料照片', alt: '人民解放军进入北平（1949年1月31日历史照片）', caption: '人民解放军进入北平（1949年1月31日·历史资料照片）', artist: '佚名（1949年1月31日）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:PLA_Enters_Peking.jpg' },
      gallery: [
        { src: 'assets/photos/06-beiping.jpg', role: '历史资料照片', alt: '人民解放军进入北平（1949年1月31日历史照片）', caption: '人民解放军进入北平（1949年1月31日·历史资料照片）', artist: '佚名（1949年1月31日）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:PLA_Enters_Peking.jpg' },
        { src: 'assets/photos/06-boat.jpg', role: '文献文物', alt: '渡江战役使用的木船（中国国家博物馆藏）', caption: '渡江战役中使用过的木船（中国国家博物馆藏）', artist: 'Shujianyang', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wooden_ship_at_NMC.jpg' },
        { src: 'assets/photos/06-nanjing.jpg', role: '历史资料照片', alt: '人民解放军占领南京总统府（1949年4月）', caption: '人民解放军占领南京总统府（邹健东 摄，1949年4月·历史资料照片）', artist: '邹健东（1949年4月）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:People%27s_Liberation_Army_occupied_the_presidential_palace_1949.jpg' },
        { src: 'assets/photos/06-ceremony.jpg', role: '历史资料照片', alt: '开国大典（1949年10月1日历史照片）', caption: '开国大典——1949年10月1日，毛泽东主席在天安门城楼上宣告中华人民共和国中央人民政府成立（历史资料照片）', artist: '佚名（1949年10月1日）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mao_Proclaiming_New_China.JPG' },
        { src: 'assets/photos/06-kaiguo.jpg', role: '实景影像', place: '天安门', alt: '北京天安门城楼正面全景', caption: '天安门（北京）——1949年10月1日，开国大典在这里举行', artist: '张瑜', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tiananmen_beijing_Panorama.jpg' }
      ],
      film: { start: 58, end: 69, year: '1949', title: '新生', caption: '1949年10月1日，中国人民从此站起来了。' }
    },
    {
      id: 'n7',
      no: '08',
      year: '1950—1953',
      dateLabel: '1950.10—1953.07',
      tag: '保家卫国',
      title: '抗美援朝 国威军威',
      text: '1950年10月，中国人民志愿军雄赳赳、气昂昂跨过鸭绿江。上甘岭的焦土、长津湖的冰雪，见证着志愿军将士的钢铁意志。1953年7月，朝鲜停战协定签订，打出了新中国的国威军威。',
      keywords: ['抗美援朝', '上甘岭', '长津湖'],
      art: 'kmyc',
      photo: { src: 'assets/photos/07-cpv-soldier-1950.jpg', role: '历史资料照片', alt: '1950年朝鲜战争中的中国人民志愿军战士', caption: '1950年，中国人民志愿军战士在朝鲜前线（历史资料照片）', artist: '《人民画报》（1951年3月）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:195103_1950年朝鲜战争中国志愿军士兵.png' },
      gallery: [
        { src: 'assets/photos/07-cpv-soldier-1950.jpg', role: '历史资料照片', alt: '1950年朝鲜战争中的中国人民志愿军战士', caption: '1950年，中国人民志愿军战士在朝鲜前线（历史资料照片）', artist: '《人民画报》（1951年3月）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:195103_1950年朝鲜战争中国志愿军士兵.png' },
        { src: 'assets/photos/07-peng-dehuai-1950.jpg', role: '历史资料照片', alt: '1950年彭德怀赴朝鲜前留影', caption: '1950年，彭德怀任中国人民志愿军司令员兼政治委员（历史资料照片）', artist: '佚名（1950年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1950_Pang_Dehuai_going_to_Korea.jpg' },
        { src: 'assets/photos/07-shangganling.jpg', role: '历史资料照片', alt: '上甘岭阵地上的志愿军战士（1952年历史照片）', caption: '上甘岭阵地上的志愿军战士（1952年·历史资料照片）', artist: '佚名（1952年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Battle_of_Triangle_Hill_Chinese_Infantrymen.jpg' },
        { src: 'assets/photos/07-return.jpg', role: '历史资料照片', alt: '志愿军部队凯旋回国（1958年历史照片）', caption: '志愿军部队凯旋回国（1958年·历史资料照片）', artist: '韓荣志（1958年春）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_troops_leaving_Korea.jpg' },
        { src: 'assets/photos/07-kmyc.jpg', role: '实景影像', place: '抗美援朝纪念馆', alt: '抗美援朝纪念馆外景', caption: '抗美援朝纪念馆（辽宁丹东）——铭记保家卫国的伟大胜利', artist: '红烧腰果', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Memorial_Hall_to_Resist_U.S._Aggression_and_Aid_Korea02.jpg' },
        { src: 'assets/photos/07-duanqiao.jpg', role: '实景影像', place: '鸭绿江断桥', alt: '鸭绿江断桥（辽宁丹东）', caption: '鸭绿江断桥（辽宁丹东）——志愿军由此跨过鸭绿江', artist: '红烧腰果', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Broken_bridge_of_Yalu_River_in_Dandong.jpg' },
        { src: 'assets/photos/07-tower.jpg', role: '实景影像', place: '抗美援朝纪念塔', alt: '抗美援朝纪念塔（辽宁丹东）', caption: '抗美援朝纪念塔（辽宁丹东）', artist: '红烧腰果', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Memorial_Tower_to_Resist_U.S._Aggression_and_Aid_Korea.jpg' }
      ],
      film: { start: 69, end: 80, year: '1950—1953', title: '卫国', caption: '雄赳赳，气昂昂，保家卫国，打出新中国的国威军威。' }
    },
    {
      id: 'n11',
      no: '09',
      year: '1955—1970',
      dateLabel: '1964.10—1970.04',
      tag: '两弹一星',
      title: '两弹一星 铸盾卫国',
      text: '1955年，党中央作出发展原子能事业的战略决策。1964年10月16日，中国第一颗原子弹在新疆罗布泊爆炸成功；1967年6月17日，第一颗氢弹空爆试验成功；1970年4月24日，东方红一号人造地球卫星发射成功。广大科技工作者和部队官兵在艰苦条件下自力更生、协同攻关，铸就了“两弹一星”精神，为国家安全和国防现代化奠定坚实基石。',
      keywords: ['两弹一星', '第一颗原子弹', '东方红一号'],
      art: 'twobombs',
      photo: { src: 'assets/photos/11-atomic-bomb.jpg', alt: '1964年10月16日中国第一颗原子弹爆炸成功（历史照片）', caption: '1964年10月16日，中国第一颗原子弹在新疆罗布泊爆炸成功（历史资料照片）', place: '罗布泊', artist: '《人民画报》（1965年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1965-01_1964年_首次原子弹爆炸.jpg' },
      gallery: [
        { src: 'assets/photos/11-atomic-bomb.jpg', role: '历史资料照片', place: '罗布泊', alt: '1964年10月16日中国第一颗原子弹爆炸成功（历史照片）', caption: '1964年10月16日，中国第一颗原子弹在新疆罗布泊爆炸成功（历史资料照片）', artist: '《人民画报》（1965年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1965-01_1964年_首次原子弹爆炸.jpg' }, { src: 'assets/photos/11-atomic-news.jpg', role: '文献文物', place: '北京', alt: '1964年《人民日报》关于中国第一颗原子弹爆炸成功的报道', caption: '1964年《人民日报》关于中国第一颗原子弹爆炸成功的报道（历史资料）', artist: '《人民画报》（1965年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:1965-01_1964年人民日报_首次原子弹爆炸.jpg' }, { src: 'assets/photos/11-dfh1.jpg', role: '历史资料照片', place: '北京', alt: '东方红一号人造地球卫星（1970年历史照片）', caption: '1970年4月24日，东方红一号人造地球卫星发射成功（历史资料照片）', artist: '新华社（1970年）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dongfanghong-1.jpg' }, { src: 'assets/photos/11-dfh1-model.jpg', role: '文献文物', place: '呼和浩特', alt: '航天科技展览中的东方红一号卫星实物展品', caption: '航天科技展览中的东方红一号卫星实物展品', artist: 'Brücke-Osteuropa', license: 'CC0', licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', sourceUrl: 'https://commons.wikimedia.org/wiki/File:DFH-1_Satellite.jpg' }
      ]

    },
    {
      id: 'n14',
      no: '10',
      year: '1978—1997',
      dateLabel: '1978—1997',
      tag: '科技强军',
      title: '精兵之路 科技强军',
      text: '改革开放新时期，人民军队建设指导思想实行战略性转变，走中国特色精兵之路。1985年，中国人民解放军裁减员额100万；科技强军成为鲜明导向，军队院校教育、国防科技和新型军事人才培养不断加强。1997年7月1日，中国人民解放军驻香港部队进驻香港，履行香港防务职责。',
      keywords: ['精兵之路', '百万大裁军', '科技强军', '驻港部队'],
      art: 'reform',
      photo: { src: 'assets/photos/14-nudt-gate.jpg', role: '实景影像', place: '长沙', alt: '国防科技大学校门', caption: '国防科技大学校门——军队院校是军事科技人才培养的重要阵地', artist: 'Huangdan2060', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:National_University_of_Defense_Technology1.jpg' },
      gallery: [
        { src: 'assets/photos/14-nudt-gate.jpg', role: '实景影像', place: '长沙', alt: '国防科技大学校门', caption: '国防科技大学校门——军队院校是军事科技人才培养的重要阵地', artist: 'Huangdan2060', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:National_University_of_Defense_Technology1.jpg' },
        { src: 'assets/photos/14-hk-garrison-building.jpg', role: '实景影像', place: '香港中环', alt: '中国人民解放军驻香港部队大厦', caption: '位于香港中环的中国人民解放军驻香港部队大厦——1997年7月1日，驻港部队进驻香港履行防务职责', artist: 'Choinowski', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_People%27s_Liberation_Army_Forces_Hong_Kong_Building_2016.jpg' }
      ]
    },
    {
      id: 'n12',
      no: '11',
      year: '1998—2008',
      dateLabel: '1998.08—2008.05',
      tag: '抢险救灾',
      title: '抢险救灾 人民至上',
      text: '从1998年长江、嫩江、松花江流域抗洪抢险，到2008年汶川特大地震抗震救灾，人民子弟兵始终冲锋在前。1998年夏，广大官兵和民兵预备役人员奋战在抗洪一线，用血肉之躯筑起“钢铁长城”；2008年5月12日汶川地震发生后，解放军和武警部队官兵迅速奔赴灾区，搜救被困群众、抢通生命通道、运送救灾物资，用实际行动诠释了人民军队为人民的根本宗旨。',
      keywords: ['九八抗洪', '汶川抗震', '人民子弟兵'],
      art: 'relief',
      photo: { src: 'assets/photos/12-wenchuan-rescue.jpg', alt: '2008年汶川地震中救援人员将被困50余小时的老人救出', caption: '2008年5月，汶川地震中，被困50余小时的老人被救援人员救出（历史资料照片）', place: '都江堰', artist: 'Courtesy of Miniwiki.org', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sichuan_earthquake_save..JPG' },
      gallery: [
        { src: 'assets/photos/12-wenchuan-rescue.jpg', role: '历史资料照片', place: '都江堰', alt: '2008年汶川地震中救援人员将被困50余小时的老人救出', caption: '2008年5月，汶川地震中，被困50余小时的老人被救援人员救出（历史资料照片）', artist: 'Courtesy of Miniwiki.org', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sichuan_earthquake_save..JPG' }, { src: 'assets/photos/12-wenchuan-relief.jpg', role: '历史资料照片', place: '成都双流国际机场', alt: '2008年5月18日救灾物资运抵成都双流国际机场', caption: '2008年5月18日，救灾物资运抵成都双流国际机场（历史资料照片）', artist: 'Tech. Sgt. Chris Vadnais（公开资料）', license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Defense.gov_photo_essay_080518-F-9750V-006.jpg' }, { src: 'assets/photos/12-wenchuan-mourning.jpg', role: '实景影像', place: '北京天安门广场', alt: '2008年5月19日全国哀悼日天安门广场下半旗悼念汶川地震遇难同胞', caption: '2008年5月19日全国哀悼日，天安门广场下半旗悼念汶川地震遇难同胞', artist: 'Neo-Jay', license: 'CC BY-SA 3.0', licenseUrl: 'http://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:National_mourning_for_2008_Sichuan_earthquake_victims_-_Tiananmen_Square,_Beijing,_2008-05-19_(Cropped).jpg' }
      ]

    },
    {
      id: 'n8',
      no: '12',
      year: '2012—2022',
      dateLabel: '2012—2022',
      tag: '新时代强军',
      title: '强军兴军 迈向一流',
      text: '党的十八大以来，党中央、中央军委领导推进新时代强军事业，确立党在新时代的强军目标——建设一支听党指挥、能打胜仗、作风优良的人民军队，把人民军队建设成为世界一流军队。2020年，党中央提出确保2027年实现建军一百年奋斗目标；2022年，党的二十大重申这一目标。',
      keywords: ['强军目标', '建军一百年奋斗目标', '世界一流军队'],
      art: 'xinshidai',
      photo: { src: 'assets/photos/08-xinshidai.jpg', role: '实景影像', place: '辽宁舰', alt: '中国人民解放军海军辽宁舰航行照', caption: '辽宁舰——中国人民解放军海军第一艘航空母舰', artist: 'Baycrest', license: 'CC BY-SA 2.5', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aircraft_Carrier_Liaoning_CV-16.jpg' },
      gallery: [
        { src: 'assets/photos/08-xinshidai.jpg', role: '实景影像', place: '辽宁舰', alt: '中国人民解放军海军辽宁舰航行照', caption: '辽宁舰——中国人民解放军海军第一艘航空母舰', artist: 'Baycrest', license: 'CC BY-SA 2.5', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aircraft_Carrier_Liaoning_CV-16.jpg' },
        { src: 'assets/photos/08-j20-2016.jpg', role: '实景影像', place: '珠海', alt: '珠海航展飞行表演中的歼-20（2016年11月）', caption: '珠海航展飞行表演中的歼-20（2016年11月·实景影像）', artist: 'Alert5', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:J-20_at_Airshow_China_2016.jpg' },
        { src: 'assets/photos/08-shandong-2019.jpg', role: '实景影像', alt: '建造中的中国海军首艘国产航空母舰山东舰（2019年6月）', caption: '建造中的中国海军首艘国产航空母舰山东舰（2019年6月·实景影像）', artist: 'Tyg728', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_aircraft_carrier_Shandong_in_2019.jpg' },
        { src: 'assets/photos/08-liaoning2.jpg', role: '实景影像', place: '辽宁舰', alt: '辽宁舰编队远海训练（2021年4月）', caption: '辽宁舰编队远海训练（2021年4月·公开资料影像）', artist: '公开资料', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:PLANS_Liaoning_(CV-16)_20210404.jpg' },
        { src: 'assets/photos/08-j20.jpg', role: '实景影像', place: '北京', alt: '庆祝建党100周年空中梯队飞行表演中的歼-20', caption: '庆祝建党100周年空中梯队飞行表演中的歼-20', artist: '維基小霸王', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:%E5%BB%BA%E5%85%9A%E7%99%BE%E5%B9%B4_%E7%A9%BA%E4%B8%AD%E6%A2%AF%E9%98%9F%E9%A3%9E%E8%A1%8C%E8%A1%A8%E6%BC%94_J-20_1.jpg' },
        { src: 'assets/photos/08-j15.jpg', role: '实景影像', place: '辽宁舰', alt: '歼-15舰载战斗机从辽宁舰滑跃起飞（2022年5月）', caption: '歼-15舰载战斗机从辽宁舰滑跃起飞（2022年5月·公开资料影像）', artist: '公开资料', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_PLAN_Shenyang_J-15_carrier-based_fighter_aircraft_is_taking_off_from_Chinese_aircraft_carrier_PLANS_Liaoning_(CV-16)_20220511.jpg' }
      ],
      film: { start: 80, end: 92, year: '2012—2022', title: '强军', caption: '听党指挥、能打胜仗、作风优良，向世界一流军队迈进。' }
    },
    {
      id: 'n13',
      no: '13',
      year: '2020—2022',
      dateLabel: '2020.01—2022.12',
      tag: '抗击疫情',
      title: '抗击疫情 人民至上',
      text: '2020年初，新冠肺炎疫情突如其来。1月23日武汉关闭离汉通道，全国346支医疗队、4.2万余名医务人员驰援湖北，人民军队派出4000余名医务人员承担火神山医院等救治任务。2月2日、2月8日，火神山医院和雷神山医院相继交付使用。4月8日武汉解除离汉通道管控，疫情防控取得阶段性重要成效。此后，全国统筹疫情防控和经济社会发展，有序推进新冠病毒疫苗接种；人民军队持续参与医疗救治、物资保障和群防群控，以实际行动守护人民生命安全和身体健康。',
      keywords: ['抗击新冠疫情', '武汉保卫战', '人民至上 生命至上'],
      art: 'pandemic',
      photo: { src: "assets/photos/13-covid-pla-medical-team.jpg", role: "历史影像", alt: "2020年1月24日除夕夜，陆军军医大学150人医疗队连夜集结驰援武汉", caption: "2020年1月24日除夕夜，陆军军医大学抽组150人医疗队连夜集结，驰援武汉抗击新冠肺炎疫情（新闻影像截图）", place: "重庆", artist: "Jia Nan, Yu Shengnan, Yu Fangzhou & Yin Chuandong / China News Service（2020年）", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:%E9%99%86%E5%86%9B%E5%86%9B%E5%8C%BB%E5%A4%A7%E5%AD%A6150%E4%BA%BA%E5%8C%BB%E7%96%97%E9%98%9F%E9%99%A4%E5%A4%95%E5%A4%9C%E9%A9%B0%E6%8F%B4%E6%AD%A6%E6%B1%89.webm" },
      gallery: [
        { src: "assets/photos/13-covid-pla-medical-team.jpg", role: "历史影像", place: "重庆", alt: "2020年1月24日除夕夜，陆军军医大学150人医疗队连夜集结驰援武汉", caption: "2020年1月24日除夕夜，陆军军医大学抽组150人医疗队连夜集结，驰援武汉抗击新冠肺炎疫情（新闻影像截图）", artist: "Jia Nan, Yu Shengnan, Yu Fangzhou & Yin Chuandong / China News Service（2020年）", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:%E9%99%86%E5%86%9B%E5%86%9B%E5%8C%BB%E5%A4%A7%E5%AD%A6150%E4%BA%BA%E5%8C%BB%E7%96%97%E9%98%9F%E9%99%A4%E5%A4%95%E5%A4%9C%E9%A9%B0%E6%8F%B4%E6%AD%A6%E6%B1%89.webm" },
        { src: "assets/photos/13-covid-pla-airlift.jpg", role: "历史影像", alt: "2020年1月，军队医护人员与保障人员将抗疫物资装上运输机", caption: "2020年1月，军队医护人员与保障人员将抗疫物资装上运输机，紧急驰援武汉（新闻影像截图）", artist: "Jia Nan, Yu Shengnan, Yu Fangzhou & Yin Chuandong / China News Service（2020年）", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:%E9%99%86%E5%86%9B%E5%86%9B%E5%8C%BB%E5%A4%A7%E5%AD%A6150%E4%BA%BA%E5%8C%BB%E7%96%97%E9%98%9F%E9%99%A4%E5%A4%95%E5%A4%9C%E9%A9%B0%E6%8F%B4%E6%AD%A6%E6%B1%89.webm" },
        { src: "assets/photos/13-covid-pla-aid.jpg", role: "文献文物", place: "北京", alt: "中国共产党历史展览馆展陈：军队支援湖北医疗队队员迷彩服、签满名字的防护服与运-20模型", caption: "中国共产党历史展览馆展陈：军队支援湖北医疗队队员迷彩服、签满名字的防护服与运-20模型", artist: "N509FZ", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Figures_of_People%27s_Liberation_Army_Medical_Aid_at_MCPC_(20220911165005).jpg" },
        { src: "assets/photos/13-covid-pla-boarding-pass.jpg", role: "文献文物", place: "北京", alt: "中国共产党历史展览馆展陈：军队支援湖北医疗队登机牌与武汉解封火车票", caption: "中国共产党历史展览馆展陈：军队支援湖北医疗队登机牌，以及2020年4月8日武汉解除离汉通道管控当日的火车票与登机牌", artist: "N509FZ", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Boarding_pass_of_PLA_Medical_Aid_and_tickets_after_Wuhan_unlock_at_MCPC_(20220911164935).jpg" }
      ]

    },
    {
      id: 'n15',
      no: '14',
      year: '2023—2026',
      dateLabel: '2023—2026',
      tag: '冲刺百年',
      title: '科技强军 向新而行',
      text: '2023年以来，全军聚焦实现建军一百年奋斗目标，加快国防科技创新和新型军事人才培养，推进国防和军队现代化建设。2025年9月3日，纪念中国人民抗日战争暨世界反法西斯战争胜利80周年阅兵在北京举行，受阅部队以严整阵容接受检阅，中国维和部队方队也亮相阅兵场。2026年，强军事业进入冲刺阶段，广大官兵以昂扬姿态迎接建军100周年。',
      keywords: ['建军一百年奋斗目标', '国防科技创新', '新型军事人才', '2025年阅兵'],
      art: 'future',
      photo: { src: 'assets/photos/15-parade-band.jpg', role: '实景影像', place: '北京天安门广场', alt: '2025年9月3日纪念中国人民抗日战争暨世界反法西斯战争胜利80周年阅兵式上的联合军乐团', caption: '2025年9月3日，纪念中国人民抗日战争暨世界反法西斯战争胜利80周年阅兵式在北京天安门广场举行（实景影像）', artist: 'President of Russia', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:2025_China_Victory_Day_Parade.jpg' },
      gallery: [
        { src: 'assets/photos/15-parade-band.jpg', role: '实景影像', place: '北京天安门广场', alt: '2025年9月3日纪念中国人民抗日战争暨世界反法西斯战争胜利80周年阅兵式上的联合军乐团', caption: '2025年9月3日，纪念中国人民抗日战争暨世界反法西斯战争胜利80周年阅兵式在北京天安门广场举行（实景影像）', artist: 'President of Russia', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:2025_China_Victory_Day_Parade.jpg' },
        { src: 'assets/photos/15-flag-helicopters.jpg', role: '实景影像', place: '北京', alt: '2025年9月3日阅兵式上悬挂旗帜的直升机编队', caption: '阅兵式上，悬挂旗帜的直升机编队飞过北京上空（2025年9月3日·实景影像）', artist: 'N509FZ', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Flag-bearing_helicopters_for_V-J_Day_2025_Parade_(20250903094334).jpg' },
        { src: 'assets/photos/15-peacekeepers.jpg', role: '实景影像', place: '北京', alt: '2025年9月3日阅兵式上的维和部队方队', caption: '维和部队方队接受检阅——中国军队参与联合国维和行动，为维护世界和平贡献力量（2025年9月3日·实景影像）', artist: 'President of Russia', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chinese_UN_Peacekeepers_at_the_2025_China_Victory_Day_Parade.jpg' }
      ]
    },
    {
      id: 'n9',
      no: '15',
      year: '2027',
      dateLabel: '2027',
      tag: '青春接力',
      title: '建军百年 吾辈接力',
      text: '2027年，人民军队将迎来建军100周年，如期实现建军一百年奋斗目标。百年征程，接力棒交到我们这一代青年手中。无论是携笔从戎、参军报国，还是在校园里厚植家国情怀，青春都可以与强军同行。',
      keywords: ['建军一百年奋斗目标', '青春接力', '强国有我'],
      art: 'jieli',
      photo: { src: 'assets/photos/09-jieli.jpg', role: '实景影像', place: '人民英雄纪念碑', alt: '北京天安门广场人民英雄纪念碑', caption: '人民英雄纪念碑（北京天安门广场）——铭记历史，青春接力', artist: 'Yaoleilei', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jinianbei.jpg' },
      gallery: [
        { src: 'assets/photos/09-jieli.jpg', role: '实景影像', place: '人民英雄纪念碑', alt: '北京天安门广场人民英雄纪念碑', caption: '人民英雄纪念碑（北京天安门广场）——铭记历史，青春接力', artist: 'Yaoleilei', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jinianbei.jpg' },
        { src: 'assets/photos/09-parade-2019.jpg', role: '实景影像', place: '北京天安门广场', alt: '庆祝中华人民共和国成立70周年阅兵式中的受阅方队', caption: '庆祝中华人民共和国成立70周年阅兵式中的受阅方队通过天安门广场（2019年10月·实景影像）', artist: 'Gilbert Dréan', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:D%C3%A9fil%C3%A9_de_l%27Arm%C3%A9e_chinoise_pour_le_70e_anniversaire_de_la_cr%C3%A9ation_de_la_RPC,_2019.jpg' },
        { src: 'assets/photos/09-parade-2015.jpg', role: '实景影像', place: '北京', alt: '纪念抗战胜利70周年阅兵式上的受阅官兵与空中梯队', caption: '纪念中国人民抗日战争暨世界反法西斯战争胜利70周年阅兵式上的受阅官兵与空中梯队（2015年9月·实景影像）', artist: '公开资料', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_military_parade_in_honor_of_the_70-th_anniversary_of_the_end_of_the_Second_world_war_03.jpg' },
        { src: 'assets/photos/09-pioneers.jpg', role: '实景影像', place: '人民英雄纪念碑', alt: '人民英雄纪念碑前执勤的少先队员', caption: '人民英雄纪念碑前执勤的少先队员——青春接力', artist: 'CEphoto, Uwe Aranas', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beijing_China_Tiananmen-Square-Young_Pioneers_of_China-01.jpg' },
        { src: 'assets/photos/09-square.jpg', role: '实景影像', place: '天安门广场', alt: '天安门广场与人民英雄纪念碑', caption: '天安门广场与人民英雄纪念碑', artist: 'Dan Lundberg', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:20160503_China_5680_crop_Beijing_sRGB_(29367734464).jpg' }
      ],
      film: { start: 92, end: 100, year: '2027', title: '接力', caption: '建军一百年奋斗目标，召唤我们这一代青年的接力。' }
    }
  ],

  /* ============ 真实历史音视频（公有领域 / CC 许可，随工程本地打包） ============ */
  media: [
    {
      node: 'n5', type: 'audio',
      src: 'assets/media/anthem-1935-pathe.ogg',
      title: '《义勇军进行曲》1935 年百代原版录音',
      caption: '1935年，百代公司录制電通公司歌唱隊演唱的《义勇军进行曲》——这首歌后来成为中华人民共和国国歌（真实历史录音，公有领域）',
      transcript: '歌词（1935年电影《风云儿女》主题歌，田汉作词、聂耳作曲）：起来！不愿做奴隶的人们！把我们的血肉，筑成我们新的长城！中华民族到了最危险的时候，每个人被迫着发出最后的吼声。起来！起来！起来！我们万众一心，冒着敌人的炮火，前进！冒着敌人的炮火，前进！前进！前进！进！\n录音说明：这是目前存世最早的《义勇军进行曲》录音之一，由百代公司灌录，演唱者为電通公司歌唱队。',
      artist: '電通公司歌唱隊 / 百代公司（1935年）',
      license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:March_of_the_Volunteers_(Pathe_Records_-_1935).ogg',
      note: '原始录音，未经改动'
    },
    {
      node: 'n5', type: 'video',
      src: 'assets/media/fengyun-1935.webm', poster: 'assets/media/fengyun-1935-poster.jpg',
      title: '电影《风云儿女》片段（1935 年）',
      caption: '1935年电通影片公司电影《风云儿女》片段——《义勇军进行曲》正是这部电影的主题歌（真实历史影像，公有领域）',
      transcript: '画面说明：影片讲述青年诗人辛白华投笔从戎、奔赴抗日前线的故事。本片段呈现影片尾声：众人高唱《义勇军进行曲》，与抗战队伍汇合的主题场景。\n背景说明：《风云儿女》由许幸之执导，1935年5月上映，主题歌《义勇军进行曲》由田汉作词、聂耳作曲，后成为中华人民共和国国歌。',
      artist: '电通影片公司（1935年）',
      license: 'Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sons_and_Daughters_in_a_Time_of_Storm.ogv',
      note: '仅作格式转换（Theora → WebM），画面内容未改动'
    },
    {
      node: 'n8', type: 'video',
      src: 'assets/media/j20-firstflight.webm', poster: 'assets/media/j20-firstflight-poster.jpg',
      title: '歼-20 首飞 10 周年纪录短片',
      caption: '歼-20隐形战斗机首飞10周年纪录短片（真实新闻影像，CC BY 3.0 许可）',
      transcript: '画面说明：短片回顾歼-20隐形战斗机2011年1月11日首飞的历史时刻，以及此后十年间试验试飞、列装部队、公开亮相的发展历程。\n背景说明：歼-20由成都飞机工业集团研制，是我国自主研制的第五代隐形战斗机，2016年11月在珠海航展首次公开飞行表演，2017年列装部队。',
      artist: '中国新闻网（2021年）',
      license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/deed.zh',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2021%E5%B9%B41%E6%9C%889%E6%97%A5_%E6%AD%BC20%E9%A3%9E%E6%9C%BA%E9%A6%96%E9%A3%9E10%E5%91%A8%E5%B9%B4%EF%BC%9A%E5%87%8C%E4%BA%91%E5%86%8D%E5%A5%8B%E9%A3%9E.webm',
      note: '经降采样压缩（480p WebM），画面内容未改动'
    }
  ],

  /* ============ B. 寄语墙种子数据 ============ */
  seedMessages: [
    {
      name: '一名在校大学生',
      role: '大学生',
      text: '从课本里的南昌起义，到校园里的国防教育，百年军魂从未走远。愿以吾辈青春，护这盛世山河。',
      date: '2026-12-16'
    },
    {
      name: '退役大学生士兵 小周',
      role: '退役大学生士兵',
      text: '脱下军装，军魂不改。军营教会我的担当，会带到课堂和未来的岗位上。迎接建军100周年，向军旗敬礼！',
      date: '2026-12-16'
    },
    {
      name: '共青团员 小陈',
      role: '共青团员',
      text: '百年恰是风华正茂。愿以青春之我，赴强军之约。',
      date: '2026-12-15'
    },
    {
      name: '青年教师 王老师',
      role: '教师',
      text: '把强军故事讲给更多青年听，让家国情怀在课堂上生根发芽。',
      date: '2026-12-15'
    },
    {
      name: '大学生 小刘',
      role: '大学生',
      text: '军训时站过的军姿，是我离军旗最近的一次。向最可爱的人致敬！',
      date: '2026-12-14'
    },
    {
      name: '环工学子 小李',
      role: '大学生',
      text: '1927—2027，一条路走了整整一百年。下一个百年，接力棒在我们手里。',
      date: '2026-12-14'
    }
  ],

  roles: ['大学生', '共青团员', '退役大学生士兵', '教师', '其他'],

  /* ============ C. 百年问答（点亮坐标的解锁问题，史实与节点文案一致） ============ */
  quiz: {
    n14: { q: '1985年，人民军队建设的一项重大举措是什么？', options: ['裁减员额100万，走精兵之路', '取消全部军队院校', '停止国防科技研究'], a: 0, explain: '1985年裁减员额100万，推动军队建设走中国特色精兵之路。' },
    n15: { q: '2023—2026年，人民军队建设聚焦哪个奋斗目标？', options: ['实现建军一百年奋斗目标', '停止国防和军队现代化', '只保留单一兵种'], a: 0, explain: '全军聚焦实现建军一百年奋斗目标，加快国防科技创新和新型军事人才培养。' },
    n1: { q: '打响了武装反抗国民党反动派第一枪的起义是？', options: ['秋收起义', '南昌起义', '广州起义'], a: 1, explain: '1927年8月1日的南昌起义，标志着中国共产党独立领导革命战争、创建人民军队的开端。' },
    n2: { q: '三湾改编把党的基层组织建在哪一级，从此确立党对军队的绝对领导？', options: ['连上', '团部', '师部'], a: 0, explain: '“支部建在连上”，党的领导在基层扎下根来。' },
    n3: { q: '确立思想建党、政治建军原则的会议是？', options: ['遵义会议', '八七会议', '古田会议'], a: 2, explain: '1929年12月古田会议回答了“建设一支什么样的军队、怎样建设军队”的根本问题。' },
    n10: { q: '1931年11月在瑞金宣告成立的政权是？', options: ['中华苏维埃共和国临时中央政府', '陕甘宁边区政府', '晋察冀边区政府'], a: 0, explain: '中华苏维埃第一次全国代表大会在瑞金叶坪召开，中国共产党开始了局部执政实践。' },
    n4: { q: '红军三大主力胜利会师是在哪一年？', options: ['1935年10月', '1936年10月', '1937年10月'], a: 1, explain: '1936年10月，红军三大主力会师，长征胜利结束，纵横十余省、行程二万五千里。' },
    n5: { q: '1937年平型关大捷打破了哪个“神话”？', options: ['日军不可战胜的神话', '皇军速胜论的神话', '大东亚共荣圈的神话'], a: 0, explain: '平型关大捷是全民族抗战以来中国军队取得的重大胜利，振奋了全国军民信心。' },
    n6: { q: '解放战争中奠定胜局的“三大战役”是指？', options: ['淞沪、武汉、广州会战', '辽沈、淮海、平津战役', '渡江、上海、福州战役'], a: 1, explain: '辽沈、淮海、平津三大战役后，1949年10月1日开国大典举行，中国人民从此站起来了。' },
    n7: { q: '中国人民志愿军跨过鸭绿江是在什么时候？', options: ['1949年10月', '1951年6月', '1950年10月'], a: 2, explain: '1950年10月，志愿军雄赳赳、气昂昂跨过鸭绿江，保家卫国。' },
    n11: { q: '中国第一颗原子弹爆炸成功是在什么时候、什么地方？', options: ['1964年10月16日，罗布泊', '1967年6月17日，酒泉', '1970年4月24日，西昌'], a: 0, explain: '1964年10月16日，我国第一颗原子弹在新疆罗布泊爆炸成功；1970年东方红一号卫星发射成功。' },
    n12: { q: '1998年夏天，人民子弟兵用血肉之躯筑起“钢铁长城”是在哪条战线上？', options: ['抗击非典一线', '长江、嫩江、松花江抗洪一线', '汶川地震救灾一线'], a: 1, explain: '九八抗洪中，广大官兵和民兵预备役人员奋战在大江大河大堤上；2008年又奔赴汶川抗震救灾一线。' },
    n13: { q: '2020年除夕夜连夜集结驰援武汉的军队医疗队，承担了哪所医院的救治任务？', options: ['协和医院', '雷神山医院', '火神山医院'], a: 2, explain: '人民军队派出4000余名医务人员承担火神山医院等救治任务，2020年2月2日火神山医院交付使用。' },
    n8: { q: '党在新时代的强军目标是建设一支什么样的人民军队？', options: ['机械化、信息化、智能化', '听党指挥、能打胜仗、作风优良', '召之即来、来之能战、战之必胜'], a: 1, explain: '听党指挥是灵魂，能打胜仗是核心，作风优良是保证，目标是把人民军队建设成为世界一流军队。' },
    n9: { q: '建军一百年奋斗目标将在哪一年如期实现？', options: ['2025年', '2035年', '2027年'], a: 2, explain: '2027年，人民军队将迎来建军100周年，如期实现建军一百年奋斗目标——接力棒交到我们这一代青年手中。' }
  },

  /* ============ 创作与 AI 说明 ============ */
  statement: {
    origin: '本作品为“数智新技艺”赛道交互 H5 作品，由作者独立创意、设计并完成内容编排。所有插画、动画、图表均由原创 SVG / Canvas / CSS 代码实时绘制；历史与实景照片均为公共领域或已获公开授权的史料图片，全部素材随工程本地打包。全片未使用 AI 图像生成、AI 视频生成或 AI 音乐生成，未使用商业字体与受版权保护的音频素材；背景环境声与影片配乐均为本地原创管弦配乐，由离线脚本合成导出，不使用 Web Audio 实时生成，字体调用系统开源字体（Noto Serif CJK SC / Noto Sans CJK SC）。',
    photoNote: '照片仅作等比缩放、完整呈现与叠加文字展示（影像与长卷主图不裁切人物肖像），音视频仅作格式转码与压缩，均未改变原始内容。',
    ai: [
      '人工智能（AI）辅助编程：开发阶段使用 AI 编程助手辅助编写与调试部分 HTML/CSS/JavaScript 代码，全部代码经作者审阅、测试并定稿。',
      '人工智能（AI）辅助文案：资料梳理与文案打磨阶段，使用 AI 辅助归纳公开史料时间线、润色语句；全部史实、年份、政治表述均由作者对照党的十九大报告、党的二十大报告及中国政府网、国防部公开发布内容逐条核对后定稿。',
      '未使用 AI 生成图片、音频、视频；作品主体创意、结构设计、视觉风格、交互方案与内容取舍均由作者完成。'
    ],
    label: '依据《人工智能生成合成内容标识办法》（国信办通字〔2025〕2号）及强制性国家标准 GB 45438-2025《网络安全技术 人工智能生成合成内容标识方法》，本作品设置显式标识（首屏提示、页面底部、影片起始画面与播放周边、寄语海报、说明弹层）和隐式标识（HTML 元数据、aigc-content.json、海报 PNG 的 tEXt/AIGC 元数据字段），并在提交材料中同步填报《人工智能应用说明》，留存创作过程记录备查。',
    symbolNote: '涉及的国家标志：五星红旗按《中华人民共和国国旗法》及国家标准规定的 30×20 网格制法绘制（长宽比 3:2，大星外接圆半径 3、小星半径 1，小星各有一角尖正对大星中心，红色 #EE1C25、黄色 #FFFF00），平面无变形、不作商业用途；作品未仿制、变形或不当使用军旗、军徽、国徽等标志（天安门实景照片中的国徽为原照片组成部分）。',
    sources: [
      '《决胜全面建成小康社会 夺取新时代中国特色社会主义伟大胜利——在中国共产党第十九次全国代表大会上的报告》',
      '《高举中国特色社会主义伟大旗帜 为全面建设社会主义现代化国家而团结奋斗——在中国共产党第二十次全国代表大会上的报告》',
      '中国政府网、中华人民共和国国防部、中国军网公开报道与史料'
    ]
  }
};

/* ============ WebP 按需替换（映射表由 tools/gen-webp.py 离线生成） ============ */
(function () {
  var MAP = window.CV_WEBP_MAP || {};
  var ok = false;
  try {
    var c = document.createElement('canvas'); c.width = c.height = 2;
    ok = c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  } catch (e) { ok = false; }
  function rep(s) { return (ok && s && MAP[s]) ? MAP[s] : s; }
  function asset(s) { return (s && window.CV_ASSET_URL) ? window.CV_ASSET_URL(s) : s; }
  (window.CV_DATA.nodes || []).forEach(function (n) {
    if (n.photo && n.photo.src) n.photo.src = asset(rep(n.photo.src));
    (n.gallery || []).forEach(function (it) { it.src = asset(rep(it.src)); });
  });
  (window.CV_DATA.media || []).forEach(function (m) {
    if (m.poster) m.poster = asset(rep(m.poster));
    if (m.src) m.src = asset(rep(m.src));
  });
})();
