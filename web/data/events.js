const chronicle={
  "version": 1,
  "places": {
    "chen": {
      "name": "陈县",
      "coord": [
        114.88,
        33.73
      ]
    },
    "pei": {
      "name": "沛县",
      "coord": [
        116.94,
        34.72
      ]
    },
    "feng": {
      "name": "丰邑",
      "coord": [
        116.6,
        34.7
      ]
    },
    "xianyang": {
      "name": "咸阳",
      "coord": [
        108.701,
        34.331
      ]
    },
    "hangu": {
      "name": "函谷关",
      "coord": [
        110.92,
        34.63
      ]
    },
    "hongmen": {
      "name": "鸿门",
      "coord": [
        109.211,
        34.371
      ]
    },
    "pengcheng": {
      "name": "彭城",
      "coord": [
        117.18,
        34.26
      ]
    },
    "jingxing": {
      "name": "井陉口",
      "coord": [
        114.14,
        38.03
      ]
    },
    "xingyang": {
      "name": "荥阳",
      "coord": [
        113.38,
        34.79
      ]
    },
    "luoyang": {
      "name": "洛阳",
      "coord": [
        112.45,
        34.62
      ]
    },
    "changan": {
      "name": "长安",
      "coord": [
        108.88,
        34.3
      ]
    },
    "weiyang": {
      "name": "未央宫",
      "coord": [
        108.878,
        34.296
      ]
    }
  },
  "events": [
    {
      "id": "chen-wang",
      "title": "陈胜称王",
      "year": -209,
      "type": "crown",
      "importance": 5,
      "placeIds": [
        "chen"
      ],
      "steps": [
        {
          "actor": "陈胜所部",
          "verb": "攻下陈县"
        },
        {
          "actor": "陈胜",
          "verb": "召集当地豪杰，称王，国号张楚"
        }
      ],
      "reference": {
        "volume": 7
      }
    },
    {
      "id": "liu-rise",
      "title": "刘邦起兵",
      "year": -209,
      "type": "rise",
      "importance": 5,
      "placeIds": [
        "pei"
      ],
      "steps": [
        {
          "actor": "沛县令、萧何、曹参",
          "verb": "商议响应陈胜，召刘邦回沛"
        },
        {
          "actor": "沛县令",
          "verb": "反悔，闭城拒守"
        },
        {
          "actor": "刘邦",
          "verb": "将帛书射入城中"
        },
        {
          "actor": "沛县父老",
          "verb": "杀沛令，开城拥立刘邦为沛公"
        }
      ],
      "reference": {
        "volume": 7
      }
    },
    {
      "id": "feng-fight",
      "title": "丰邑争夺",
      "year": -208,
      "type": "siege",
      "importance": 4,
      "placeIds": [
        "feng"
      ],
      "steps": [
        {
          "actor": "刘邦所部",
          "verb": "出城击败围军"
        },
        {
          "actor": "刘邦",
          "verb": "留雍齿守丰"
        },
        {
          "actor": "雍齿",
          "verb": "以丰降魏"
        },
        {
          "actor": "刘邦所部",
          "verb": "回攻丰邑未克"
        },
        {
          "actor": "刘邦所部",
          "verb": "收复丰邑，雍齿逃往魏地"
        }
      ],
      "reference": {
        "volume": 8
      }
    },
    {
      "id": "enter-xianyang",
      "title": "刘邦入咸阳",
      "year": -206,
      "type": "capture",
      "importance": 5,
      "placeIds": [
        "xianyang"
      ],
      "steps": [
        {
          "actor": "刘邦",
          "verb": "拘押子婴并进入咸阳"
        },
        {
          "actor": "刘邦部将",
          "verb": "争抢金银财宝"
        },
        {
          "actor": "张良",
          "verb": "劝谏"
        }
      ],
      "reference": {
        "volume": 9
      }
    },
    {
      "id": "hangu-fall",
      "title": "函谷关易手",
      "year": -206,
      "type": "siege",
      "importance": 4,
      "placeIds": [
        "hangu"
      ],
      "steps": [
        {
          "actor": "刘邦所部",
          "verb": "派兵镇守、闭关",
          "controlAfter": "刘邦所部"
        },
        {
          "actor": "项羽所部、诸侯联军",
          "verb": "进抵关外"
        },
        {
          "actor": "项羽所部",
          "verb": "强攻"
        },
        {
          "actor": "项羽所部",
          "verb": "攻破占领",
          "controlAfter": "项羽所部"
        }
      ],
      "reference": {
        "volume": 9
      }
    },
    {
      "id": "hongmen-feast",
      "title": "鸿门宴",
      "year": -206,
      "type": "treaty",
      "importance": 5,
      "placeIds": [
        "hongmen"
      ],
      "steps": [
        {
          "actor": "项羽所部、诸侯联军",
          "verb": "越戏水驻扎"
        },
        {
          "actor": "刘邦",
          "verb": "赴鸿门谢罪"
        },
        {
          "actor": "项庄",
          "verb": "舞剑、意图行刺"
        },
        {
          "actor": "项伯",
          "verb": "舞剑、以身翼蔽刘邦"
        },
        {
          "actor": "樊哙",
          "verb": "带剑拥盾闯帐"
        }
      ],
      "reference": {
        "volume": 9
      }
    },
    {
      "id": "pengcheng-battle",
      "title": "彭城之战",
      "year": -205,
      "type": "battle",
      "importance": 5,
      "placeIds": [
        "pengcheng"
      ],
      "steps": [
        {
          "actor": "刘邦及诸侯联军",
          "verb": "进入彭城，连日设宴"
        },
        {
          "actor": "项羽所部",
          "verb": "回师突袭，击溃汉军"
        },
        {
          "actor": "刘邦",
          "verb": "趁大风突围"
        }
      ],
      "reference": {
        "volume": 9
      }
    },
    {
      "id": "jingxing-battle",
      "title": "井陉之战",
      "year": -204,
      "type": "battle",
      "importance": 5,
      "placeIds": [
        "jingxing"
      ],
      "steps": [
        {
          "actor": "韩信所部、汉军",
          "verb": "率军攻赵"
        },
        {
          "actor": "赵军",
          "verb": "屯兵井陉口拦截"
        },
        {
          "actor": "韩信所部",
          "verb": "先头部队出关背水列阵"
        },
        {
          "actor": "韩信所部轻骑",
          "verb": "袭占赵营、易帜"
        },
        {
          "actor": "汉军",
          "verb": "两面夹击、大破赵军"
        }
      ],
      "reference": {
        "volume": 10
      }
    },
    {
      "id": "xingyang-defense",
      "title": "荥阳突围与失守",
      "year": -204,
      "type": "defend",
      "importance": 5,
      "placeIds": [
        "xingyang"
      ],
      "steps": [
        {
          "actor": "陈平、纪信",
          "verb": "纪信假扮汉王出降，刘邦从西门脱身"
        },
        {
          "actor": "项羽",
          "verb": "烧死纪信"
        },
        {
          "actor": "项羽所部",
          "verb": "攻陷荥阳，俘获周苛"
        }
      ],
      "reference": {
        "volume": 10
      }
    },
    {
      "id": "nangong",
      "title": "南宫论成败",
      "year": -202,
      "type": "court",
      "importance": 4,
      "placeIds": [
        "luoyang"
      ],
      "steps": [
        {
          "actor": "刘邦",
          "verb": "在洛阳南宫设宴，问群臣楚汉胜负之由"
        }
      ],
      "reference": {
        "volume": 11
      }
    },
    {
      "id": "hanxin-arrest",
      "title": "韩信被捕",
      "year": -201,
      "type": "person",
      "importance": 4,
      "placeIds": [
        "chen"
      ],
      "steps": [
        {
          "actor": "刘邦",
          "verb": "在陈地会诸侯，下令拘捕韩信"
        }
      ],
      "reference": {
        "volume": 11
      }
    },
    {
      "id": "return-pei",
      "title": "高祖还乡",
      "year": -195,
      "type": "person",
      "importance": 3,
      "placeIds": [
        "pei"
      ],
      "steps": [
        {
          "actor": "刘邦",
          "verb": "在沛宫宴请父老，酒酣作歌"
        }
      ],
      "reference": {
        "volume": 12
      }
    },
    {
      "id": "wall-start",
      "title": "征调民众筑长安",
      "year": -192,
      "type": "build",
      "importance": 3,
      "placeIds": [
        "changan"
      ],
      "steps": [
        {
          "actor": "汉政府",
          "verb": "征发长安周边民众筑城，六月再征徒隶"
        }
      ],
      "reference": {
        "volume": 12
      }
    },
    {
      "id": "wall-resume",
      "title": "续筑长安城",
      "year": -190,
      "type": "build",
      "importance": 3,
      "placeIds": [
        "changan"
      ],
      "steps": [
        {
          "actor": "汉政府",
          "verb": "再次征发民众筑城，三十日后停工"
        }
      ],
      "reference": {
        "volume": 12
      }
    },
    {
      "id": "enter-weiyang",
      "title": "诛吕与文帝入宫",
      "year": -180,
      "type": "court",
      "importance": 5,
      "placeIds": [
        "weiyang"
      ],
      "steps": [
        {
          "actor": "刘章",
          "verb": "率兵入宫，追杀吕产"
        },
        {
          "actor": "汉文帝刘恒",
          "verb": "以代王身份进入未央宫"
        }
      ],
      "reference": {
        "volume": 13
      }
    }
  ]
};
if(typeof module!=="undefined")module.exports=chronicle;
