 // 年份沿用地图的《通鉴》纪年标题，秦汉十月岁首，不能当作逐月公历换算。
 // courseLine 指《熊逸讲透资治通鉴·秦汉风云》转写稿，section 为该年条次。
export const dateReviews=new Map()
function group(year,section,ids,month='',note=''){
  const [era,volume,anchor]={[-205]:['二',9,3453],[-204]:['三',10,3867],[-198]:['九',12,5184]}[year]
  for(const suffix of ids.split(' ')){
    const id='qh-'+suffix
    if(dateReviews.has(id))throw Error(id)
    dateReviews.set(id,{year,dateText:'汉高帝'+era+'年'+month,volume,section,anchor,...(note?{note}:{})})
  }
}
group(-205,1,'116-yidi-killed','冬十月','课程讨论异说，此处依《通鉴》所系年月。')
group(-205,6,'117-hanwangxin-king','十一月','课程称本年第二个月，十月为岁首。')
group(-205,12,'118-chenping-flee 119-chenping-officer 121-chenping-distrust')
group(-205,13,'121-donggong 121-mourning','三月')
group(-205,13,'122-chenyu-condition 122-fake-head')
group(-205,14,'122-coalition 122-tianheng 122-pengyue-join 123-pengcheng-entry 123-xiangyu-return 123-pengcheng-rout 123-liubang-escape 123-family-pursuit 124-lost-children 124-push-children 124-prisoners','四月')
group(-205,'14–16','125-xiayi','','彭城败后至下邑，五月明确对应抵达荥阳。下邑收兵与问策均未单标月份。')
group(-205,17,'125-xingyang','五月')
group(-205,17,'125-guan-ying')
group(-205,18,'126-chenping-defense 126-chenping-reply')
group(-205,19,'127-weibao-defect')
group(-205,'20–21','127-capital-policy','六月','六月回栎阳，立储等事随记。')
group(-205,22,'127-feiqiu')
group(-205,23,'127-famine')
group(-205,24,'128-xiaohe-guard','八月')
group(-205,24,'128-baosheng')
group(-205,25,'128-lishi-weibao 129-hanxin-feint')
group(-205,25,'129-weibao-captured','九月')
group(-205,26,'129-hanxin-plan')
group(-205,26,'129-dai-battle','后九月')
group(-204,4,'133-suishing 133-suishi 133-yingbu-defeat','','按卷十叙事归年。二年已遣随何（课程第3737行），此处为抵九江游说及后续战事，历时数月，起月未定。')
group(-204,4,'133-liubang-yingbu','十二月')
group(-204,4,'133-xiangbo-jun 134-lishi-liuguo 134-zhangliang-chou')
group(-204,5,'135-chenping-gold 135-rumor 135-fanzeng 135-fanzeng-dies')
group(-204,5,'136-jixin 136-jixin-burned','五月')
group(-204,5,'137-weibao-killed 137-yuansheng 137-wan-ye')
group(-204,5,'137-pengyue','五月','《通鉴》记渡睢，课程转写作渡淮，河名待核。')
group(-204,5,'137-caogao','五月','此处守成皋者为终公，曹咎守成皋见同年九月第9条。')
group(-204,5,'137-xingyang-fall 137-xiaoxiuwu','六月')
group(-198,2,'177-qiangzu','','第178讲第5200行回顾上讲和亲与移民，九年纪年另见第5184行。')
