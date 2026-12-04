# Choice 首页背景

## 当前本地第三版：只保留一个分岔

public/assets/choice-landscape-v3.png，1536×1024，由 StarLeap 生图技能单次生成。用户认为第二版太杂乱，因此仅保留一条Y形分岔路，取消台阶、门洞、几何体与背景点阵。保留全视口、原配色、时钟与现有动画。

提示词：

> Minimal full-bleed landscape background for Choice, a youthful life-choice website. 1536x1024. EXACTLY ONE sculptural road: one broad gently curving yellow ribbon enters from the bottom edge, then splits ONCE into a clean Y-shaped fork toward the upper-right. Only two branches, no further splits. The entire subject is this single forked road. Remove all buildings, stairs, doors, arches, platforms, blocks, circles, decorative contour lines and extra roads. Preserve neo-brutalist palette: butter yellow #FFE17C flat ground, yellow road, restrained charcoal #171E19 thin contours and hard side shadows, at most a tiny muted sage #B7C6C2 side surface. Premium matte paper sculpture, simple clear silhouette, spacious restrained editorial composition. Place the Y junction in the right third; leave the left two-thirds largely empty yellow for headline and input UI. No horizon or rectangular frame; yellow ground extends continuously to all four edges. The road may continue beyond the bottom and right edges. No text, no characters, no clock, no UI, no dots, no busy detail, no blue, no purple, no photorealism. Calm, refined, very minimal. One road, one fork, ample negative space.

## 1.1 发布后的本地第二版

新增 public/assets/choice-landscape-v2.png（1536×1024），用同一 StarLeap 生图技能单次生成，保留第一版文件。以多层道路、台阶和门洞增加空间层次，黄/黑/鼠尾草绿不变。网页将其作为固定的全视口背景，不再局限在内容矩形，利用整体柔和覆盖保持阅读对比；时钟由独立 SVG 实现，不烘焙进图片。

生成提示词：

> Use case: stylized-concept. Full-bleed panoramic immersive background for Choice, a youthful life decision web application. Landscape 1536x1024. Preserve the established neo-brutalist art direction exactly: butter yellow #FFE17C dominates, charcoal #171E19 contour lines and physical offset shadows, muted sage #B7C6C2 accents. Build a richly composed but restrained architectural paper landscape: winding raised yellow ribbon roads split into alternative paths, several stepped platforms at different depths, subtle contour-line paths, one small distant stairway and archway suggesting possible futures, interlocking geometric sculptural forms. Main structures concentrated along the far right third and lower edge, scattered low-contrast contour lines at far left edge. Center-left upper half is very calm spacious flat yellow for black headline overlay. Three-quarter isometric perspective, premium editorial 3D matte paper maquette, sophisticated visual hierarchy, no photorealism. Edge-to-edge scene continues OUTSIDE all four image edges: no rectangular framing, no card, no border, no vignette, no built-in fade, no obvious gradient boundary. Uniform yellow ambient ground, no horizon seam. Layered spatial depth and crisp fine contours, not a single simple road. Avoid any clock because an animated clock will be rendered separately in the webpage. No words, no letters, no characters, no UI elements, no neon, no purple, no blue, no beige, no glass. Keep quiet areas truly quiet; details belong on the margins. This is a website background, not a poster or finished UI screenshot.

## 1.1 发布版原始背景

文件：public/assets/choice-landscape-v1.png，1536×1024，约1.8MB。

生成方式：[starleap-image-generation](C:/Users/CHZ/.agents/skills/starleap-image-generation/SKILL.md) 的公司接口脚本，单次调用。服务返回 PNG，因此按实际文件格式接入。

意图：乔易斯是 Choice 的谐音，用一条道路展开多个分岔表达选择。用户要求不改变当前配色与主要设计风格。

生成提示词：

> Use case: stylized-concept. Create a premium abstract background image for a Chinese young adult life-choice web app, Choice. Landscape 1536x1024. Strict existing Neo-Brutalist palette: dominant flat butter yellow #FFE17C, charcoal #171E19 outlines and hard shadows, small muted sage green #B7C6C2 accents. A sophisticated spacious sculptural landscape made of a single broad yellow ribbon road that forks into two possible paths, with a second distant subtle fork. Position most road sculpture in the right third and bottom edge; keep the left half and middle very quiet yellow negative space for actual UI text. Slight isometric perspective, tactile matte yellow paper and solid geometric forms, clear thin charcoal contours, controlled hard offset shadows, crisp editorial art direction, restrained detail, tiny subtle dot grid consistent with neo-brutalist graphic design. Tone optimistic, thoughtful, refined and youthful. No characters, no words, no typography, no letters, no logos, no interface, no buttons. No gradients dominating the palette, no neon, no glassmorphism, no purple, no blue, no busy decorations. Seamless-looking yellow edges fading by sparse composition, enough negative space for reading. Maintain the yellow visual identity, do not produce a dark or beige theme.

动画由网页实现：18秒轻缓缩放平移、鼠标小幅视差；支持暂停、离屏暂停和减少动态效果。不是视频文件。
