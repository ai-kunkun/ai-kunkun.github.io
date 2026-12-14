window.profileData = {
  // Public MapMyVisitors report, checked 2026-12-15 (UTC+8).
  // The widget reports pageviews. The geographic table reports visits.
  visitors: {
    date: '2026-12-15', pageviews: 1995, unlocated: 524,
    // Region code, visits, approximate longitude and latitude for the marker.
    regions: [
      ['US',702,-98,38], ['ES',175,-3,40], ['AU',117,134,-26], ['SG',109,103.8,1.4],
      ['PT',74,-8.5,39], ['GB',47,-2,54], ['HK',47,114.2,22.3], ['CA',23,-105,57],
      ['TW',22,121,23.5], ['IN',15,79,21], ['IE',12,-8,53], ['KR',11,128,36],
      ['BR',11,-51,-12], ['CN',11,105,35], ['IR',11,54,32], ['JP',10,139,37],
      ['DE',7,10,51], ['ID',6,111,-6], ['NZ',5,174,-39], ['CH',5,8,47],
      ['RU',4,99,61], ['FR',4,2,47], ['BY',3,28,54], ['NG',3,8,10],
      ['DK',2,10,56], ['IQ',2,44,33], ['FI',2,26,64], ['CO',2,-74,4],
      ['AE',2,54,24], ['JO',2,36,31], ['HU',2,19,47], ['EC',2,-79,-1],
      ['MM',2,96,22], ['GE',1,44,42], ['BE',1,4,50.5], ['NO',1,9,62],
      ['NL',1,5,52.5], ['MY',1,102,4.5], ['DZ',1,3,28], ['CR',1,-84,10],
      ['GR',1,23,39], ['MZ',1,35,-18], ['RS',1,21,44], ['AR',1,-64,-35],
      ['CG',1,15,-1], ['VN',1,107,16], ['AX',1,20,60], ['SE',1,16,62], ['AT',1,14,47.5]
    ]
  },
  papers: [
    {
      id: "pasa",
      title: "PASA: A Principled Embedding-Space Watermarking Approach for LLM-Generated Text under Semantic-Invariant Attacks",
      authors: "Zhenxin Ai, Haiyun He†",
      venue: "ICML 2026",
      summary: {
        en: "PASA groups tokens with similar meanings so that a watermark can remain detectable after paraphrasing.",
        zh: "PASA 把语义相近的词元聚成一组，使文本经过改写后仍能检测到水印。"
      },
      paper: "https://proceedings.mlr.press/v306/ai26b.html",
      project: "https://ai-kunkun.github.io/PASA_page/",
      code: "https://github.com/ai-kunkun/PASA",
      arxiv: "https://arxiv.org/abs/2605.10977",
      bibtex: `@inproceedings{pmlr-v306-ai26b,
  title     = {{PASA}: A Principled Embedding-Space Watermarking Approach for {LLM}-Generated Text under Semantic-Invariant Attacks},
  author    = {Ai, Zhenxin and He, Haiyun},
  booktitle = {Proceedings of the 43rd International Conference on Machine Learning},
  series    = {Proceedings of Machine Learning Research},
  volume    = {306},
  pages     = {1271--1290},
  year      = {2026},
  publisher = {PMLR},
  url       = {https://proceedings.mlr.press/v306/ai26b.html}
}`
    },
    {
      id: "niagara",
      title: "Niagara: Normal-Integrated Geometric Affine Field for Scene Reconstruction From a Single View",
      authors: "Xianzu Wu*, Zhenxin Ai*, Harry Yang, Ser-Nam Lim, Jun Liu, Huan Wang†",
      venue: "TCSVT 2026",
      summary: {
        en: "Niagara combines depth and surface normals to reconstruct 3D scenes from a single photograph and render new viewpoints.",
        zh: "Niagara 结合深度与表面法线信息，从一张照片重建三维场景，并合成新视角的图像。"
      },
      paper: "https://ieeexplore.ieee.org/document/11299106",
      project: "https://ai-kunkun.github.io/Niagara_page/",
      code: "https://github.com/xianzuwu/Niagara",
      arxiv: "https://arxiv.org/abs/2503.12553",
      bibtex: `@article{wu2026niagara,
  title   = {{Niagara}: Normal-Integrated Geometric Affine Field for Scene Reconstruction From a Single View},
  author  = {Wu, Xianzu and Ai, Zhenxin and Yang, Harry and Lim, Sernam and Liu, Jun and Wang, Huan},
  journal = {IEEE Transactions on Circuits and Systems for Video Technology},
  year    = {2026},
  volume  = {36},
  number  = {5},
  pages   = {6866--6876},
  doi     = {10.1109/TCSVT.2025.3643728}
}`
    },
    {
      id: "litesalnet",
      title: "A Lightweight Multistream Framework for Salient Object Detection in Optical Remote Sensing",
      authors: "Zhenxin Ai, Huilan Luo†, Jianqin Wang",
      venue: "TGRS 2025",
      summary: {
        en: "LiteSalNet detects salient objects in remote sensing imagery by predicting their regions, edges and skeletons in parallel.",
        zh: "LiteSalNet 并行预测目标区域、边缘和骨架，从遥感图像中识别显著目标。"
      },
      paper: "https://ieeexplore.ieee.org/document/10945380",
      project: "https://ai-kunkun.github.io/LiteSalNet_page/",
      code: "https://github.com/ai-kunkun/LiteSalNet",
      bibtex: `@article{ai2025lightweight,
  title   = {A Lightweight Multistream Framework for Salient Object Detection in Optical Remote Sensing},
  author  = {Ai, Zhenxin and Luo, Huilan and Wang, Jianqin},
  journal = {IEEE Transactions on Geoscience and Remote Sensing},
  year    = {2025},
  volume  = {63},
  pages   = {1--15},
  doi     = {10.1109/TGRS.2025.3555647}
}`
    }
  ],
  links: {
    scholar: "https://scholar.google.com/citations?hl=en&user=NOuBBWcAAAAJ",
    github: "https://github.com/ai-kunkun",
    orcid: "https://orcid.org/0009-0007-4720-2442",
    email: "mailto:zhenxinai@hkust-gz.edu.cn",
    university: "https://hkust-gz.edu.cn/",
    advisor: "https://haiyun-he.github.io/",
    daily: "https://github.com/ai-kunkun/Watermarking-arxiv-daily",
    remover: "https://github.com/guillaumemeyer/watermarks-remover"
  },
  bio: {
    en: `I'm Zhenxin Ai (艾振欣), a research assistant at HKUST(GZ).
I will begin my Ph.D. here under the supervision of Prof. Haiyun He.
I received my B.Eng. in Artificial Intelligence from Jiangxi University of Science and Technology, where I was advised by Prof. Huilan Luo.
During my final year, I was a visiting student in Prof. Huan Wang’s ENCODE Lab at Westlake University.`,
    zh: `我是艾振欣，现为香港科技大学（广州）HKUST(GZ) 研究助理，即将在何海韵教授的指导下攻读博士学位。
我本科毕业于江西理工大学人工智能专业，师从罗会兰教授。
大四期间，我在西湖大学王欢教授的 ENCODE Lab 访学。`
  },
  research: {
    en: `I study trustworthy AI, with a focus on watermarking for multimodal large language models.
My work in computer vision covers single-view 3D reconstruction and salient object detection in remote sensing images.`,
    zh: `我研究可信人工智能，主要关注多模态大语言模型的水印技术。
我在计算机视觉领域的工作包括单视图三维重建和遥感图像显著目标检测。`
  },
  news: {
    en: [
      "2026-07  I launched Watermarking arXiv Daily, an automated index of new watermarking papers.",
      "2026-05  Our paper PASA was accepted at ICML 2026.",
      "2025-12  Our paper Niagara was accepted by IEEE TCSVT.",
      "2025-08  I joined HKUST(GZ) as a research assistant.",
      "2025-06  I received my B.Eng. in Artificial Intelligence from Jiangxi University of Science and Technology.",
      "2025-03  Our paper on LiteSalNet was accepted by IEEE TGRS."
    ],
    zh: [
      "2026-07  发布了 Watermarking arXiv Daily，每天自动整理 arXiv 上新增的水印研究论文。",
      "2026-05  论文 PASA 被 ICML 2026 录用。",
      "2025-12  论文 Niagara 被 IEEE TCSVT 录用。",
      "2025-08  加入香港科技大学（广州），担任研究助理。",
      "2025-06  毕业于江西理工大学人工智能专业，获工学学士学位。",
      "2025-03  论文 LiteSalNet 被 IEEE TGRS 录用。"
    ]
  },
  experience: {
    en: [
      "Aug 2025 – Present   Research Assistant · HKUST(GZ) · Prof. Haiyun He",
      "Feb 2025 – Jul 2025  Algorithm Intern · Z.ai · LLM post-training and fine-tuning",
      "Jul 2024 – Jan 2025  Visiting Student · ENCODE Lab, Westlake University · Prof. Huan Wang",
      "Sep 2021 – Jun 2025  B.Eng. in Artificial Intelligence · Jiangxi University of Science and Technology · Prof. Huilan Luo"
    ],
    zh: [
      "2025 年 8 月至今           香港科技大学（广州）· 研究助理 · 何海韵教授",
      "2025 年 2 月至 7 月        智谱 AI · 算法实习生 · 大语言模型后训练与微调",
      "2024 年 7 月至 2025 年 1 月  西湖大学 ENCODE Lab · 访问学生 · 王欢教授",
      "2021 年 9 月至 2025 年 6 月  江西理工大学 · 人工智能专业工学学士 · 罗会兰教授"
    ]
  }
};
