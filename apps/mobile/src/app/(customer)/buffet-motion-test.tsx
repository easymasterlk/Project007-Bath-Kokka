import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, Text, View, ScrollView, useWindowDimensions, type ImageSourcePropType } from 'react-native';

// V3.2 multi-pot integration test. Reuses the approved left cycle and aligns each selected pot to its scoop station. No API or order writes.
const A = {
  background: require('../../../assets/buffet/environment/background.png'),
  table: require('../../../assets/buffet/environment/table-surface.webp'),
  pot: require('../../../assets/buffet/pots/pot-base.png'),
  rim: require('../../../assets/buffet/pots/pot-rim.png'),
  fill: require('../../../assets/buffet/food/dhal/dhal-fill.png'),
  rice: require('../../../assets/buffet/food/white-rice/rice-portion.png'),
  dhal: require('../../../assets/buffet/food/dhal/dhal-portion.png'),
  sprite: require('../../../assets/buffet/animation/v3/reach/left-cycle.png'),
};
type Frame = { index: number; durationMs: number; plateCenter: { x:number; y:number }; spoonCenter: { x:number; y:number }; carrying: boolean; reveal: boolean };
const meta = require('../../../assets/buffet/animation/v3/reach/left-cycle.json') as { frameWidth:number; frameHeight:number; columns:number; rows:number; frames:Frame[] };
const frames = meta.frames;
const SPEED = 1.15;
const starts = frames.map((_,i) => frames.slice(0,i).reduce((s,f)=>s+f.durationMs*SPEED,0));
const total = frames.reduce((s,f)=>s+f.durationMs*SPEED,0);
const revealIndex = frames.findIndex(f=>f.reveal);
const revealAt = starts[revealIndex];
// Preserve the approved pose timing and pot geometry; animate only the food transfer.
const dropMs = 115;
const landAt = revealAt + dropMs;
const pourFrame = frames[revealIndex];
const lastLoadedFrame = frames[revealIndex - 1];
const SW = 360, CW = 360, CH = CW * meta.frameHeight/meta.frameWidth, CY = 15;
const sx = CW / meta.frameWidth, sy = CH / meta.frameHeight;
const scoop = frames.find(f=>f.carrying) ?? frames[2];
// Keep the idle ladle clear of the rim while leaving the scoop inside the opening.
const POT_OFFSET_X = 0;
const POT_OFFSET_Y = 8; // Move the pot and table down together in scene units.
const STAGE_H = 380;
const FRONT_RIM_Y = 32; // Keep only the lower (front-facing) rim above the hand.
const potX = scoop.spoonCenter.x*sx + POT_OFFSET_X;
const potY = CY + scoop.spoonCenter.y*sy - 33.5 + POT_OFFSET_Y;
// Contact hand + ladle cutout from the existing sprite; no external asset required.
const SCOOP_PATCH = { uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGsAAABVCAYAAABOzxrRAAAeaUlEQVR42u2da6wkaXnff9Vd9+rbuc9lZ3Z3dnd2lwCOLRmJOCYfIAnY+RIJCyUOsRBKlCiyBESK5JjIIKHwAStEWI6SKCsEsSMRg0jsKMIaEjtxDFgYA8t6l9nb7NzPtS9VXZe3Ll35UPXWqerT5+zM7OzOnGVf6eic7j7ndHf96/88/+f/PG+1wmtc3/z8R5dOtW1MvY1qOFi2BYBuGAC09eJ7SzMP/K0yd1+eRI3bs/J2FgsAYlF8D4OQVPhEcYbvTwlETCgEfhgSxQlBkjGdKQee7+NPfXPEMVrvfO+HCYKQqHzf6mv9h/1o9hLO7f+dBEqxOvv3WR3ycFrdbpWAtXWjAux2VxYGtC2bjz/1zeXjBNSj7/5gAygvCl87WMASgGocREyySrKkpZkomolidWh1l5h5xYmeh1OyYFycPaYHQBp1DzBSr7HrqDWdKWRhAICfq/Q4XuvRd38QgEgI/ExhlgSkcXBXwMoPPatjQVs3GiABzNxd0r1rJO4WORMiTyFNNxf+jzTpYVo2VrdHyxxU4dUTPgC2oRKIuHhzZQjMwhA/L95a27T5+FPfaB0noOpsSuOAKArvThgEFFNvL3ygrRu07UEBXDAm33uFNBHkTIo/pI+mrWM/0gZOHPj7cDsg9FzSdBNvtMnU0xksLWN1e3SXVmG0S5geZFV9ffKL31COG1BeCU4dqLsF1oGlGwaa0y9EwXiLWTQmZ1KA09tA2TiH0RkgpkXoy4D2ZJNklBGlLdQ8xFq3qy84QTLKUNUdxqMhW1vb9HsdOoMVojgDgoY48XMVREC7v8pxBCqNg+p+07TuLlj1fGV1iwyR+BNmUQGGtW6T9fcBmr1ynSvXv0XgXybwPcK9Zh4a+yMGzhIAK2dX6Q2W6CxtsPzISZY5wY1nXibwLzNxp/R7HVZ7NleFAOL9f2LYx4ZVUvV5NRYBqLrdvH03n7S/NCCLRQVSyxygnlmumHPlT7/Fy1e/i781wRu7AHQHPQbOEtaKMa9ZGOeC8XMvVPeePHuCBx58F6fefo5g2+LyizsE/mVa7Q1Wel32Ji5ZGDCNZpxa7hwbVgVByF4QV6HvUFK81idynE4FFMAsGqNqBq2HThdh8IWXuX7pz3jpuRcaAK0//FdZW1unv3qyyD/1F5WHJHFCKkKiMGB7Zxexe5mbVza5eeX3eWT3MU49/AQPPrrG5hUV15vS63ZY6fd4cXNIx7T5+FPfPBasetfPf4AbvmCWlGJipmC28gOsumvMkoVwLATd9fJJJptsX/wB3//hM3g3NhcCZHV7B4rlohDuoZVq0gG6G4LEPcvW1jbu9Yu89NwLBL7HidNnOXF2g9mlLVwPBiqsdkza/f6xYdUwdQBRMaoOVEuzmSXB3QNLKkHh7mA5HaBNsH2TF5/5LjevFHL8zOPv4syZB+huPFwBpCxwNGQhTK0YlvUVvQ0e6vYYrZ7EuH6JsesSPv0CK2dH9AZLwIhp4HBufcAHfvMPjo0CzMM9/Lxb5aiuaeFFIS3Nxmnn+OwD9prBUg2HMAjpWlpxpry0ybXLBVDW0jlOP/go3aV1ljc2DoCUJ9EB0BTNPGA7SYUZC+guWaiGQ3e0ze7NK7x0+QrOcBuNkxjlv/rGr30wf/9nv3osABOtDrMoqICSjHLa+d0Pg6nwMdsZOTmj7S0uPf0C41ww2HiCtTPnWdvYWBjuFnmDdX+wpZmVN9gETJRhdx1FNQmuaDz942cZLD3P28+uYysDgoRjuUzDwE11yKbE7S565lXgvWawXv73H8uJPcx1i+loi+dfvoifJ2ysnefUubdj2VYDqMNC32FGbh1g6Q1KwGQIPnvqJMMg5kc/+CGwzSMbA9qJf+yAamk2mdZFF7skFEHBz5SFKeLOVuxhWvY+UF7C2Qfeyalzb6e/NFgI1KIQlyfRwvsP8xmlqFENB0U1OX/mNG97/BzjkYKIYzLN4Wsf+8X8OIAkaytNP7rUmCXBnYP17Bd+tToYl152eeWaysbaeVZOP0p/aXDg4NYBOQoYRfqINVZJwOf/p2SX43R48vwT9DoDQrGJrSTHjlWOZSxkkxQXhrP+GpgVDVE1l+Huc7xwbYfTp09VoW/eba9/nwdPAqccohBnSdT427ZuVGZu3T1xnA6PPf4kE1HUe908OBYWU9e00PQOXS3FD0XFsiSeVkBK1t1RzvrLf/OP8o5VuBQvXS3O4rOnTmLZVuNA1g9461Xy1VHrsF6WZVuEQYipt4nijNWeTbCyQpADmnZsRIWmGXhJ4ZLWgZIg6ZlXyPk7SlVB4US44xE7I4/Tp0/RXVpvHFz5dXgMjm4rb8VCNHpZi06KQKTYnT5LVlH7HYe8lWldulqzdaDpnQqoJJ5Wee01qcGXLl9HaCs8ePbhhouhG0bVx5qvnWY1ab4INEoWzrf0TXVGlLYWNh8L5738876JHekQ7hDF93/ukkDJENiowfzthld4R2Bp7T02r3tc2tF54vwJ1jY2Dii3RS7FbAFzFtVT80ABzNoWpPu3wyCs6rzGa5tEYOgEaU6QZPc1UHZ5gnuJCmSVyBhP9qrucHVC3kkY/O5nP5IDXN5skRoOZ0+ePFC4zoe2LBgvBGpRPXWUXNeNpriQQzNANThz3JaXqPihqIBKprsHgIKir3XbzMqCIUHucX0UcebJ8xWrclHksVmu0coMknhfFcr2/q3mr8PAm8+BEqg8jeZyV4xjWccKND8UlZBY1CZRdfv2wRqFGXFgstxr8Y71E1VIMtuQilrzLBG0MqMIX7UDvQi0eiicB+rQ3FYDKRBpNY4GYJXsSzv2sQCqp8bsBTEiORyoO8pZwyAGDJ48f461jY0SqCKRR1kbU8iKXCNNBKrMN0dW59EdPS5Bsg29PDvDilGWYXA/c+ud7/1wxSjhj49mXTlXcts5y9Q1zp85zUPnHqlqnSJ/hLVcUjQPAaK0dWgOmg9xWSwOFSGLaizZ+Kyz6jgsCVQQhAh/e/+4HdEldlr57YO1OhiwceJUNWvRALLdVF/Jq0hn6U5ksThQR92K4AAIhWhM486v//OpX74va63haMzOZEwaB0e38nUbp5Xjz5TbB+vMibWqhd+0fawDP2u6dihL6gyKhSAXLrlwD4gIKf8XsavT7WEZRmNsGqjC4v3KKjkcUwepUU/pNqpuI9Tm4OxtgXXli7+ed5dWqzNcMkGCEmXtRkhMFQtTnTVqr0XhLxcu0/Hewuesuxp1IGWdJYEJkgxba1fioqpl7iPgJFCSUfMC4rB85c+UOwuD8qCFnrtfK4QQZRqq4aAaFqphoRi9/WJ2AbtkjmplYVn0RRXIi/LWYSLDNtRGPrUNHcfpYBt6BdQf/Ot/cF+Ewvrs+mGKb55Nd8SsK1/89RzAG+0yGY0Jg5AwCFHzsMxXUhFqRJnWyDP1XKPU2h2xEKSJYBrEiDglCoMKvDo48yGzXhQDlQJ0rH3R0ZDG8b3HSg5x+plyZI5aJCxuK2dJoOTBqVs8XrhAMbaTIxVd3YZK4gRij52d7YJdyb4BPN8emQ+BdU9QhkBTb2Pq7Qbj7hu3Igr3h19k7VQLgUJ1cFp5Q67fFrO2v/wvcsu2GtZOFGekwq9As2yLKNOwbAuznTSYdZTFJAVKFEVM/AgRpwsdCxkyF7FqYUgxHCzbuW8Ak6yaV37zuUoyqM6oNA7wZwpG6r86WNZcWKmfzfUz3bItcuEeCdS8sdvWDRSjh2maTHzBzs52JffrQC3yHRfZTAeeTzWxDRXb0PnKJ38pv9esmmdTS7OrYZijVl4Ofx4J1rNf+NV85Ioq7MgDtOgghUFIlGkV46RXuEjZ5XOuemewQt8xmPhHH/xYiGrXY93FAFi29QPKz9TbKGpxgvSze4dVXVRIoLqmtVD5yTAoGbX/5m9hBqMe7g5jmGVblZMRBj57o0nFsHr+mZfideHRdwp2TcuZ71jsK8VYCIS7Q+JuHXgtahYwUBPsTh/H6aAaTvU7UZxVJ5ZlGPdN7joMqPllpH4FlE5yNFi+PyUMfMLAr964PJNlbpi3gOSZLA9YLMQBwBYJh16vhzsdEwZ+tbEhSlvFdiHhVnPvxB7EHmHgo6RF/BdRtPBkmn+99zoUzqtAp51XgqOu+urAyf1ZMdrRYAUiLs3S9FXzg8wp843IW62X5FiAN9r3yuobFBohN21VQLmpSpBrhEKQp9EB5tV3Rt4rcVEPgXVWzU8y1YVGHSjTtOitnHn1MHjUGz1MkUkVJvOWZNe8lVS/bZVOh4gikjghF+5Cb7EOlIhTjGxahdc6i+QMvrzvfjR665sO6k4FQFSyq9NbQXdW8cQdDszUD8pCBWk7VYFcFwf1kHiQll16nQHbI3ffrqoxSlpZALlqk6tlxd/uHDrGdkDST9/48TQpLlraPqv8TDmUVVLem62cTm+FlmbjiZA8vsUhz0DE1URTIGL2XG9hWJTDMvVcVleSh7FMiopCEQqiMDgIVOxVDFRUE8t20O0etqEvFA9RnFX5U7JqJ3vj94GbhlEBY5avc5YEB1jltHKM1K8YpTurtDSb2N8lL3Pdka++7q+lbftQds0DIpWhmrrVbN/8qrbzGEbVWukMVnCnY/b8GVEYEIVBAWTsgd6tvgZWs46aV3vyZCkERnEi+GF4T0Oe087JtO6hOUqKj45poTurzJKA2N8tQG7lmK9m5P7sr31RkaBJsbHasyuGSSejDljdZYiydnX/UYBJyb9ktdmNWty4+jJRXeHp3QoE1XBI1V4jL9Xrq/prqp9QQz9a+Bpeb5e9zrB24h0a9upskgMzkmXRTLm96aaemmIbKpbtsNLrNhyEo6yf+cfkTKEUGBJcS53R63awDY1v/+DHuN609BkzzHZWsUXWdPK2DHWHLdmYjIW4J1tX6wWxZNa8a6HqNrpTbNX1RNjYBRlFIdxKGKyrwbRtE4iUKM5q7fSm0Jh3LWThXGdfLIr2Sui5TEbj0qJqE0URuWrzjrPr/MXejJf2QtC7lbCQ5nAu3EMZMq9c5e2hHxGms3vSEpEh0E31Q1sjEjxPhFXekmy6LSP3b3zqd5XD8tk8IFGmNQA7zJZK3K3KjZBCwjQLhpw6c47HNnrsbG0RBgcZqxi9ha7+/Eni+9Oi9koiYiFoW2/8pFMkBHG7YJOcC5S3JcMMZ70CKq+FPubbKLp9a2Fwz/X2E7U/PdR6WgRY/bFU+KTeJiMvqtyIKAwKl6Ssn2xD5W0PFYOjShpgtrOCebUyoP5z/YSwDZ1Ot4f24KmK/cNSad6LEOhnCkk8rQDyQ1FtOjCc9WoTggSq7gPOA2XeaqdYKi0JWJ5G+4VvebDmAZNhsn4ww8AniiKUNCBMW4Rpq7pdX+fWByz3bPxszpgtGTXPrHorJDl5kgf6p1n66Z/i7MmTmLrG4B7MD9adi/o6sOng1YC6nTAoQ6GsVaQqXCTh53OUbajsukHlL8aBy04ArjclDlziwEXEKTtBsTNFgqNoJnEkDhTDUaZV7r6aug3nQ7623mTMuB0zyHQeevIdnN1Yx9Tv/fafduLRU+MqHAp/u8pRtwJUNFNufcjTMoyahI8bZ3OeRkeqsl23eBHBtJTUgJJm5EmE3eljZFNSY7nxXEKzizHoOGPRhbwqEPUupD62obPneuxsbfHQ8jqU+GycOHVPvEHbttgLYmZJgN7OyazVKhQKf/ugy74g9N0RsyS79lyvksOBSCuT9DD7SQIYTCfsjscEaU4ceAyDuCpSg+mEcao1mNpTU4wkYHc8Jk+jRu10WKkgT54//dGzvPLcjxqtmHvpC7Y0G9Mwqp2NdaAagqIO0iHTTrfd9170xgumHWRXMQuhszvOqwHMzhE5EYr+lFybwwmrgwGrPUB3GiDV+1aKamLqbSwj4Pldn8l3vscvlM+/N5rcU9fCNAwyrctwtIuIwgZQr8Ykpbwvv9U6q77qFwIpFGLaYJpkgcxfUnrb6v7ZM6Xp4y0yYN1URTcNxOgGwXRSCJLAP2AnzStS29DpKCmXrm3xP7/zPb799LM8f/U6N9N708aSQCXTXbyjgKpZSnWg8jho/O5tM2vSVqoWeT0XyJ9touqCjXLjQJNtWgWgopkM1IS20fTMjGzKiZ7J7i7EgYeIHXS1AKSevyRoJn5ZVsDG6ZNg2LQtvbiqp2lzr3rEtm0xHDWBqpyJ2m1FtxELcpcE7I7B+tBnfk/52sd+MZ/f/xRMJ0C/AVxxX1HrjKcB3XYG+nKDaaLdgdpOkMIwjsg0h5be5dLWGKO/xko7BTEtAmnsNkCrjxh0M4H+2JMsnTjD1B2TBB73qj1cH5M2KEbN8jhoxDNlLvyZrbz6PbOVQ2u/t3VHs1rzQFmGQViCE0whKMNOFCdkoYdXKjcva9OOE2xVP7L/JNodlqwpyz2bKztjxGSHoFSjUnnOT1l1ur2KuZPQx1w6ycoD54qTdXydr/+7z+Rx5POhT3z2jSqOlb0gbpeXTp2ZppUbqV9VthKU+vgZHJzIrTsad9Tgmb+IVVWDpTnDIGZzOOHq1WvsbG1xaZKwO41I/EJJjqdBBeZRaxRm9K2CbZe2xmVejKvcKIvttY0NjPOPk5w8ydrGBo5lsfPSj7n88ov7uXtwmtPn38HGkz/H17701OtOtHe+98MMR+M89ndTIDVNaxZFYQ60S4K0AcVpHXwpsu5SdPuA9XTH3bj3f/arSigErq4caP6F6YxJrjEVMe24eHLN6dbCVlJJ62axfbAe6hg6UxE3+lFS2HS6PdJTJzi9dArbMRmb7aojsPvi93nl8ia+H7IzChlOiudbWd/g//7+f8m/+p++8LqB5u9d+5ORu/etKAo/P4vcj8wi922ATXE54FTV7UzV7RxQgLYclnFKtknQzDkwX9PI6qStoG6P2OzYqGHIsJz7s9QWfu1gp3PzfOOyvb5chuuwFk7nN8Z19DbbbsLVq9ca4ddxOvSXBuiZzigeAjCIMsbl488/+xx74Yz3vOc9+JmN706wTzzE6dUumGuc7q7x7T+6kE+GQ7Yu/zj7lU/8xl0Z3/2Fv/WB/OJ2xImOwa5uvzuNA2aRm+kkN6KIPwf+gij8Frr9tNnKd1XdzkrSKEBWb0TOe4OvOX5/5ZO/lLtbw+oS3bpkTDrDj2IcU8dSW41+lmz/LztmJTbmrzMYBx5xHDPxBS/vutiGxjvOrmP01yo3ZePEKfpLg8bHXly6/Ap//PRFfvDSTbqmyvm3PcmJh59gZXWVmXOSU2fP4siLLgtBHAsmwyHT0Ra+O8qA1q984jdaAF/70lO5rYOid3LTdnIAwzTQdSOnvJ69th9VFPn/5Lq+6+WAMpkGbRF4bI9D/OEObpByc3tnvLm99d09L/rc5lRckDW0qtsKkMmR6fplWO9asv38R9+Xu6MxGDaOsu9ozAMmR6BjIRh07IZvp8b7jn4cx4QZDN2AqYgJRMJ6z+Hxh88UsrjTr7b3yMsB+f6UK1vbfPviVZ5++SYAj230OPnIY5w68yCxsczaA4/yV37mZwF45fnnmI626CxtYJZDPhIMzTDQy02Bhmk2jpOhZoi03WjtLFr5vu+Xi9jNPY88ESKPY9GaDIctfzrFdydc3xld+PELr3zuuWu7F/7y5oRoprTMVq5EMyWTQLW0uwhWAzDAMfdDnyp8UsNpMEwCZ2sHfb8sLMRIHAmmccZUxNx0Y/qGwsMPPdhgpN3pV32rIM3ZHE549pWb3ChzVNdU6Roq+qlHMLtdHnzoPE/8zM/R7fXY2bzZAMsw93OviJpOja1lZHNzKPrctlltweCOZJv8f1Hg40+nAHme+LMgTBWpHdwguvDM85c/d+F7z194xY1RdFtxWnkuW/2vi4z9zb//13LJKMmuvpI0AJOdW0ttVWwz0oA4Euim0QAqEAkTUSTb9dUlHj2xjKlrDSYa/bXCWZm4fOuZl7gxiSqg7JU11s6ep7d+Gru3hm2pKFrBpDLMLWZGPK0ek8xrMKwGrgROMjIWIfWwuAAsfLeoQ90gyjw/VJaMtGX31ri+M7rw9T/6889977p7odddaQEz19vjda05fvsf/vU81kyyMMCPmkrPC4vbXUtntdMMJVLmS6AqQSNyLMfh4bUeJ5b7qPGUVO/w5LlzGOcfpzcZ8+xzz/HHT1/EC2MGJ07RP/kwvdUTOL3iWvFBmNJtB3iZjW2pOI5zKFh1Vs20XgOcOkiSUbrRrD8lYEVYL9gVlbZZHTA3iPD8kDQKsq6OsrxxuvXM85f4D//ruQ8Dv+PPlHYeB9nruoHpn335/ymLQqQEyQvjCjQZOgtQNdqxzzjTQNUIfR/LcUD4hL7PpfL31/WMh86ss/TTP1WiWXw7+8iDhFi0BmfYWHLwMhvf3f/oLDcBpUyVQQw2BYNsrSi0g6S9EKh62JsHyJjLXSKKqseSmro1bacCLC8vD9uzi7/1oH3dT1lKvKRr6epaf/CvLm3d/D1FtxNAecN2m8m2+uc/+r7cLVvt3RrLFNNmGs7IKwbug2Q55WST4zRqubBd1GfT4Q5+ZqJvbRUHwVpFVy1SYGvkA/smsGUtuLCy3sG0HWQb09SglbjMtB5aCVJdcEhw6uLCKMsTUasV64DFc5PItg4BDoTNrsCyo+IlmnZ9b5rtTMbngQ8Zqf/lCKX9hm8NnJ+F+MxH3p93jbKuEAH1ybo6OAcKzyhGOIUiNIZTEu8GO8Mhu9YA/JQwEmStfYaY1u3t2te6a1WYc3qDijkSIMPQUXW9ka/iWKDqOmncBKz+O/PCRa6ebdKzTfLE49KlS1z43ovK1B3npml9Mpop/504cO+7a59/+u+9J59GMXm0uMWtmDaf+/p3KpaeOrlEP8vxwxBXM8mtVfy0xWi0x0ztYxkahmlhWnrFKqWc35M5C8AabBwQDJJNkkWLAJLhsB7q4ljge1OiKEJEUUNs1PNWHk8pg4yU8Iy2rvPMpZv84bObednjGhMHTwJbx+aTBY5an/nI+3PbNvnEb/835bf+5T/NNWdAFMaIcu5OglUPg4rWrVShVISm7dDt9Rr5aB6oRXmrLtMlWGkcI0S8EDCAyXCIP50y3bvGlU2Xna0bJfN8vnnR45XdcVZ6iJ8CPg2obwqw5te//eQ/z5eWexUgUgU2ckZ5vwSrsLAsnJUHGmHPUDNMZ6nBKO2IXZQSEN+bkqc+7jQhFiHReJPhJKoAGg1d3L2reH7IpLzkQb9rcWMY8b+fH+XbQQYwBB4HhqZp8aYEC+Af/9335WZvjeVeh0G/x/LG6YZUlypPKsCsbTfyk2ma5KmPIo3VV7lSjRAxeeozmd7A25oSBT47o5CWf5OtkU/ij5nOpiQTUcj0WOCLQtL4iYKj5Si6zY8ubfFnN+IM3W4TB58GPmWaVhvI1DcrWJNAZNdGV9tdQ6FvGygvvMByT8Mwlxn0e1UOc3pLjVDouW5DwreS5ki474cEcSG723F5Yeeo+P1kOiKMBKHvE8XSI81I5Qj6IXvTJFBXRwmXxllefBpdvhvBb6HbCuQzSqf3Tbs+9Ld/PptvA/VtA0W36Rk5qqFjmMvYLYHlOGQtm46ekZaXMFLLDejTuE17FhDECsLfJUwzIq+5I0Q95PJ8qqFXYNWXZJZkFcAz1z1+OGzHFB9s9OlopnwKaJutPHvNLZL7famaOQNaaRKhlp1pPwGHgFSRGA5pqVLi+wyPCnVx1MgxFTOMVgVMBcYhs4qukEMzs4pVAD/Y1fKL0+4MAh34r8DnzVbegqr8o/VmBut3/8cFDUgB0voHeCZKlS9kqJJhq76CmUEUR9VXmGYVOPWvBmNETCpiXKHgCoWhm1QgyTCYx0HxGpICuGu+lu15kZLGgVR/Hyr9mKoV86YPg3L98t/5m1maRK2SbY0zut+1GiGrMJebnYB63jkq9wS5ia1EBPmCj5oqG4oSoHLNRrGaXdyOtM2pGAH/pGRVu2RUo1X8EwFWCViSJpFaC5EVaI7RQtWNCoTD8k8dpDozX235idJgtqqZGcALE7V9cS8hjYPvAx8Fvk8x+J3UL6vwEwdWCdgsTaIZ+230CjjJtH2/0MZWolcFJo9c3JlRgZ8efnHmvGRLy8s7ysXtiN24/UwaB18C/qNQHddIfVXV7bT+YdKmaVXd4p8osGqg5WkSZSVgrTpo8mD3WoKg3cfRciaBqJSkBGffWypVYbnvWd728k4dpKxrKKoncsZBwlZsX9icit8BviJURwAYqd9SdXtWMLicgY8D0G2U8jq5P5FgzYE2qyVyZe7r8BU3pbsbzXLF6M1qACnVyVAAGe+GfAX4z3tedKEuWimmnnKA3fhg51xeP+MnGqx54OphzBP5rKtMZ7Vj1KoBkQO5GxW1qmL0GmG1ayh85Q//5K4f27fAurXiOvfKsYKu0Txkrwcob6231lvrrfXWWrj+P+UBZXvace20AAAAAElFTkSuQmCC' };
const SCOOP_FRAME = scoop.index;
const SCOOP_RECT = { x: 16*sx, y: CY+184*sy, w:107*sx, h:85*sy };

type Food = { id:string; name:string; kind:'rice'|'curry'|'protein'; fill:ImageSourcePropType; portion:ImageSourcePropType };
const MENU: Food[] = [
  {id:'rice',name:'White rice',kind:'rice',fill:require('../../../assets/buffet/food/white-rice/rice-fill.png'),portion:require('../../../assets/buffet/food/white-rice/rice-portion.png')},
  {id:'dhal',name:'Dhal',kind:'curry',fill:require('../../../assets/buffet/food/dhal/dhal-fill.png'),portion:require('../../../assets/buffet/food/dhal/dhal-portion.png')},
  {id:'beans',name:'Beans',kind:'curry',fill:require('../../../assets/buffet/food/beans/beans-fill.png'),portion:require('../../../assets/buffet/food/beans/beans-portion.png')},
  {id:'sambol',name:'Sambol',kind:'curry',fill:require('../../../assets/buffet/food/sambol/sambol-fill.png'),portion:require('../../../assets/buffet/food/sambol/sambol-portion.png')},
  {id:'potato',name:'Potato',kind:'curry',fill:require('../../../assets/buffet/food/potato/potato-fill.png'),portion:require('../../../assets/buffet/food/potato/potato-portion.png')},
  {id:'chicken',name:'Chicken',kind:'protein',fill:require('../../../assets/buffet/food/chicken/chicken-fill.png'),portion:require('../../../assets/buffet/food/chicken/chicken-portion.png')},
 ];
type Slot = 'rice'|'c1'|'c2'|'c3'|'c4'|'protein';
const CURRIES: Slot[] = ['c1','c2','c3','c4'];
const ZONES: Record<Slot, [number,number,number,number]> = {
  rice: [-17,-18,42,24], c1: [-37,-10,25,16], c2: [15,-10,25,16],
  c3: [-31,2,23,13], c4: [11,2,23,13], protein: [-10,4,20,12],
};
type Draft = Partial<Record<Slot,Food>>;
const PITCH = 112;
const PAD_LEFT = potX - PITCH/2;
const PAD_RIGHT = SW - potX - PITCH/2;
const POT_H = 145;

export default function BuffetMotionTest() {
  const {width} = useWindowDimensions();
  const k = Math.max(0.1,Math.min(width-24,480)/SW);
  const [progress] = useState(() => new Animated.Value(0));
  const running = useRef<Animated.CompositeAnimation|null>(null);
  const row = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const settle = useRef<ReturnType<typeof setTimeout>|null>(null);
  const lock = useRef(false);
  const mounted = useRef(true);
  const [ready,setReady] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  const [veg,setVeg] = useState(true);
  const [draft,setDraft] = useState<Draft>({});
  const [active,setActive] = useState<{food:Food;slot:Slot}|null>(null);
  const [message,setMessage] = useState('Swipe the buffet and tap the rice pot first.');
  const menu = MENU.filter(f=>!veg || f.kind!=='protein');
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;if(settle.current!==null)clearTimeout(settle.current);running.current?.stop();lock.current=false;}},[]);
  const b = (x:number,y:number,w:number,h:number) => ({position:'absolute' as const,left:x*k,top:y*k,width:w*k,height:h*k});
  function step(values:number[]) {
    const inputRange=[0],outputRange=[values[0]];
    for(let i=1;i<values.length;i++){
      inputRange.push(starts[i]-0.001,starts[i]);outputRange.push(values[i-1],values[i]);
    }
    inputRange.push(total);outputRange.push(values[values.length-1]);
    return progress.interpolate({inputRange,outputRange,extrapolate:'clamp'});
  }
  const spriteX=step(frames.map(f=>-(f.index%meta.columns)*CW*k));
  const spriteY=step(frames.map(f=>-Math.floor(f.index/meta.columns)*CH*k));
  function follow(which:'plateCenter'|'spoonCenter',dx:number,dy:number){
    return [{translateX:step(frames.map(f=>(f[which].x*sx+dx)*k))},{translateY:step(frames.map(f=>(f[which].y*sy+CY+dy)*k))}];
  }
  const zone=ZONES[active?.slot??'c1'];
  const [zx,zy,zw,zh]=zone;
  const dropProgress=progress.interpolate({inputRange:[0,revealAt,landAt,total],outputRange:[0,0,1,1],extrapolate:'clamp'});
  const dropOpacity=progress.interpolate({inputRange:[0,revealAt-0.01,revealAt,landAt-12,landAt,total],outputRange:[0,0,1,1,0,0],extrapolate:'clamp'});
  const dropX=dropProgress.interpolate({inputRange:[0,1],outputRange:[(lastLoadedFrame.spoonCenter.x*sx-9)*k,(pourFrame.plateCenter.x*sx+zx+zw/2-9)*k]});
  const dropY=dropProgress.interpolate({inputRange:[0,1],outputRange:[(CY+lastLoadedFrame.spoonCenter.y*sy-6)*k,(CY+pourFrame.plateCenter.y*sy+zy+zh/2-6)*k]});
  const portionOpacity=progress.interpolate({inputRange:[0,landAt-24,landAt+65,total],outputRange:[0,0,1,1],extrapolate:'clamp'});
  const portionScale=progress.interpolate({inputRange:[0,landAt-24,landAt+65,landAt+135,total],outputRange:[0.72,0.72,1.05,1,1],extrapolate:'clamp'});
  const contactOpacity=step(frames.map(f=>f.index===SCOOP_FRAME?1:0));
  function pick(food:Food,index:number){
    if(lock.current||!ready||error)return;
    const existing=(Object.keys(draft) as Slot[]).find(s=>draft[s]?.id===food.id);
    if(existing){
      if(existing==='rice'){setMessage('Rice is already served. Reset the plate to start over.');return;}
      setDraft(prev=>{const next={...prev};delete next[existing];return next;});setMessage(food.name+' removed.');return;
    }
    if(food.kind!=='rice'&&!draft.rice){setMessage('Serve rice first.');return;}
    const slot:Slot|undefined=food.kind==='rice'?'rice':food.kind==='protein'?'protein':CURRIES.find(s=>!draft[s]);
    if(!slot){setMessage('Choose up to four curries. Tap a selected curry to remove it.');return;}
    lock.current=true;setBusy(true);setMessage('Serving '+food.name+'…');
    progress.setValue(0);setActive({food,slot});
    // Temporary integration: the physical selected pot scrolls to the approved left scoop station.
    row.current?.scrollTo({x:index*PITCH*k,animated:true});
    settle.current=setTimeout(()=>{
      settle.current=null;if(!mounted.current)return;
      row.current?.scrollTo({x:index*PITCH*k,animated:false});
      const animation=Animated.timing(progress,{toValue:total,duration:Math.round(total),easing:Easing.linear,useNativeDriver:true,isInteraction:false});
      running.current=animation;
      animation.start(({finished})=>{
        if(!mounted.current)return;
        if(finished){setDraft(prev=>({...prev,[slot]:food}));setMessage(food.name+' served.');}
        else setMessage('Serving interrupted. Tap the pot again.');
        setActive(null);setBusy(false);lock.current=false;
      });
    },350);
  }
  function reset(){if(lock.current)return;progress.setValue(0);setDraft({});setActive(null);row.current?.scrollTo({x:0,animated:false});setMessage('Serve rice first.');}
  function changeMode(){if(lock.current)return;setVeg(!veg);if(!veg)setDraft(prev=>{const next={...prev};delete next.protein;return next;});row.current?.scrollTo({x:0,animated:false});}
  const count=CURRIES.filter(s=>draft[s]).length;
  const renderPortion=(slot:Slot,food:Food,pending=false)=>{
    const [x,y,w,h]=ZONES[slot];
    return <Animated.View key={slot+(pending?'-pending':'')} pointerEvents="none" style={[b(0,0,w,h),{opacity:pending?portionOpacity:1,transform:[...follow('plateCenter',x,y),{scale:pending?portionScale:1}]}]}><Image source={food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>;
  };
  return <ScrollView style={{flex:1,backgroundColor:'#FFF7E8'}} contentContainerStyle={{padding:12,paddingTop:44}}>
    <Text style={{fontSize:24,fontWeight:'800',color:'#315C38'}}>bath kokka.</Text>
    <Text style={{fontSize:25,fontWeight:'700',color:'#302319'}}>Build your plate</Text>
    <Text style={{color:'#6D6052',marginBottom:12}}>Village buffet · V3.2 integration test</Text>
    <View style={{alignSelf:'center',width:SW*k,height:STAGE_H*k,borderRadius:12,overflow:'hidden',backgroundColor:'#6B412A'}}>
      <Image source={A.background} resizeMode="cover" style={b(0,0,360,STAGE_H)}/>
      <View pointerEvents="none" style={[b(0,CY,CW,CH),{overflow:'hidden'}]}>
        <Animated.View style={{width:CW*k*meta.columns,height:CH*k*meta.rows,transform:[{translateX:spriteX},{translateY:spriteY}]}}>
          <Image source={A.sprite} resizeMode="stretch" resizeMethod="scale" fadeDuration={0} onLoad={()=>setReady(true)} onError={()=>setError(true)} style={{width:CW*k*meta.columns,height:CH*k*meta.rows}}/>
        </Animated.View>
      </View>
      {(['rice',...CURRIES,'protein'] as Slot[]).map(slot=>draft[slot]&&renderPortion(slot,draft[slot]!))}
      {active&&renderPortion(active.slot,active.food,true)}
      <Image source={A.table} resizeMode="stretch" style={b(0,potY+74,360,STAGE_H-potY-74)}/>
      <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} scrollEnabled={!busy} bounces={false} overScrollMode="never" style={b(0,potY,SW,POT_H)} contentContainerStyle={{paddingLeft:PAD_LEFT*k,paddingRight:PAD_RIGHT*k}}>
        {menu.map((food,index)=>{
          const selected=Object.values(draft).some(f=>f?.id===food.id);
          return <Pressable key={food.id} onPress={()=>pick(food,index)} disabled={busy||!ready||error} accessibilityRole="button" accessibilityLabel={'Serve '+food.name} accessibilityState={{selected,disabled:busy||!ready||error}} style={{width:PITCH*k,height:POT_H*k}}>
            <Image source={A.pot} resizeMode="stretch" style={b(-16.5,0,145,116)}/>
            <Image source={food.fill} resizeMode="stretch" style={b(11,15,90,37)}/>
            <Image source={A.rim} resizeMode="stretch" style={b(-16.5,0,145,116)}/>
            <Text numberOfLines={1} style={{position:'absolute',top:115*k,left:2*k,right:2*k,textAlign:'center',color:'#302319',backgroundColor:selected?'#E9AE36':'#FFF7E8',padding:3,borderRadius:6,fontWeight:'700'}}>{food.name}{selected?' ✓':''}</Text>
          </Pressable>;
        })}
      </ScrollView>
      {active&&<>
        {/* Approved V3 occlusion: opaque hand above rear rim, front rim in front. */}
        <Animated.View pointerEvents="none" style={[b(SCOOP_RECT.x,SCOOP_RECT.y,SCOOP_RECT.w,SCOOP_RECT.h),{opacity:contactOpacity}]}><Image source={SCOOP_PATCH} resizeMode="stretch" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(scoop.spoonCenter.x*sx-16,CY+scoop.spoonCenter.y*sy-13,32,18),{opacity:contactOpacity}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(potX-72.5,potY+FRONT_RIM_Y,145,116-FRONT_RIM_Y),{overflow:'hidden',opacity:contactOpacity}]}><Image source={A.rim} resizeMode="stretch" style={b(0,-FRONT_RIM_Y,145,116)}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(0,0,22,12),{opacity:step(frames.map(f=>f.carrying&&f.index!==SCOOP_FRAME?1:0)),transform:follow('spoonCenter',-11,-9)}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(0,0,18,12),{opacity:dropOpacity,transform:[{translateX:dropX},{translateY:dropY}]}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
      </>}
    </View>
    <Text style={{textAlign:'center',color:'#6D6052',marginTop:8}}>‹ Swipe to explore the buffet ›</Text>
    <Text accessibilityLiveRegion="polite" style={{color:'#302319',marginVertical:10}}>{error?'Sprite image failed to load.':!ready?'Loading sprite…':message}</Text>
    <View style={{backgroundColor:'#fff',borderRadius:10,padding:12,gap:6}}>
      <Text style={{fontWeight:'700',color:'#302319'}}>Rice: {draft.rice?.name??'Not served'} · Curries: {count}/4</Text>
      <Text style={{color:'#6D6052'}}>{CURRIES.map(s=>draft[s]?.name).filter(Boolean).join(', ')||'No curries selected'}</Text>
      <Text style={{color:'#6D6052'}}>Protein: {draft.protein?.name??'None'}</Text>
    </View>
    <View style={{flexDirection:'row',gap:10,marginTop:12}}>
      <Pressable disabled={busy} onPress={changeMode} style={{flex:1,padding:13,borderRadius:10,backgroundColor:'#315C38'}}><Text style={{color:'#fff',fontWeight:'700',textAlign:'center'}}>{veg?'Vegetarian':'Non-veg'}</Text></Pressable>
      <Pressable disabled={busy} onPress={reset} style={{flex:1,padding:13,borderRadius:10,backgroundColor:'#B94B23'}}><Text style={{color:'#fff',fontWeight:'700',textAlign:'center'}}>Reset plate</Text></Pressable>
    </View>
    <Text style={{marginTop:12,color:'#6D6052'}}>Prototype only: selected pot scrolls to the left serving station. One shared pour pose; independent food slots. No orders placed.</Text>
  </ScrollView>;
}
