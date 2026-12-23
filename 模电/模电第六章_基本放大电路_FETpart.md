# 6.4 共源放大电路
增强型场效应管（MOS）回顾：
![[Pasted image 20261215221404.png|232]]![[Pasted image 20261215221413.png|152]]
相比于晶体管的CCCS，场效应管实质上是VCCS，由栅源电压控制漏极电流。，并且在交流和直流状态下有不同的特性方程。
- 下面给出场效应管**饱和区**的特性：
	- 直流：
		- **耗尽型 MOSFET**（参数为夹断电压 $U_{\mathrm{GS(off)}}$ 与饱和漏极电流 $I_{\mathrm{DSS}}$，N沟道时 $U_{\mathrm{GS(off)}} < 0$）：$$I_{\mathrm{D}} = I_{\mathrm{DSS}}\left(1 - \frac{U_{\mathrm{GS}}}{U_{\mathrm{GS(off)}}}\right)^2 \quad \text{（恒流区条件：} U_{\mathrm{GS}} > U_{\mathrm{GS(off)}} \text{ 且 } U_{\mathrm{DS}} \ge U_{\mathrm{GS}} - U_{\mathrm{GS(off)}}\text{）}$$
		- **增强型 MOSFET**（参数为开启电压 $U_{\mathrm{GS(th)}}$ 与基准电流 $I_{\mathrm{DO}}$，N沟道时 $U_{\mathrm{GS(th)}} > 0$）：$$I_{\mathrm{D}} = I_{\mathrm{DO}}\left(\frac{U_{\mathrm{GS}}}{U_{\mathrm{GS(th)}}} - 1\right)^2 \quad \text{（恒流区条件：} U_{\mathrm{GS}} > U_{\mathrm{GS(th)}} \text{ 且 } U_{\mathrm{DS}} \ge U_{\mathrm{GS}} - U_{\mathrm{GS(th)}}\text{）}$$
	- 交流：$$\Delta I_{\mathrm{D}} = g_{\mathrm{m}}\Delta U_{\mathrm{GS}} \implies \dot{I}_{\mathrm{d}} = g_{\mathrm{m}}\dot{U}_{\mathrm{gs}}$$
	- 低频跨导$g_m$计算公式：（对转移特性求$U_{GS}$偏导）
		- **耗尽型 MOSFET**：$$g_{\mathrm{m}} = -\frac{2I_{\mathrm{DSS}}}{U_{\mathrm{GS(off)}}}\left(1 - \frac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(off)}}}\right)$$
		- **增强型 MOSFET**：$$g_{\mathrm{m}} = \frac{2I_{\mathrm{DO}}}{U_{\mathrm{GS(th)}}}\left(\frac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(th)}}} - 1\right)$$
### 分压式放大电路
#### 电路结构
![[Pasted image 20261216142355.png|243]]
- 可以看出，整体上和共射晶体管放大电路的分压式布局非常相似。**所有分压式布局都可以起到稳定静态工作点的效果**。
- 又可以看到相比于晶体管的分压式布局这里多了一个$R_G$，用处是提高输入交流电阻，因为MOSFET最大的好处就是本身输入阻抗无穷大，如果不连$R_G$那么输入阻抗就只剩$R_{\mathrm{G1}} \parallel R_{\mathrm{G2}}$，白白浪费了MOS的优秀特性。
### 静态分析
![[Pasted image 20261216143342.png|183]]
$$\begin{aligned}
I_{\mathrm{G}} &= 0 && \text{（栅极绝缘，静态栅流为零）} \\[6pt]
U_{\mathrm{G}} &= V_{\mathrm{DD}}\frac{R_{\mathrm{G2}}}{R_{\mathrm{G1}} + R_{\mathrm{G2}}} && \text{（}R_{\mathrm{G}}\text{ 上无压降，由分压决定栅极电位）} \\[6pt]
U_{\mathrm{G}} &= U_{\mathrm{GS}} + I_{\mathrm{D}}R_{\mathrm{S}} && \text{（输入回路 KVL 方程，注意 }I_{\mathrm{S}} = I_{\mathrm{D}}\text{）} \\[6pt]
I_{\mathrm{D}} &= I_{\mathrm{DO}}\left(\frac{U_{\mathrm{GS}}}{U_{\mathrm{GS(th)}}} - 1\right)^2 && \text{（增强型管恒流区转移特性，与上式联立解 }U_{\mathrm{GS}}、I_{\mathrm{D}}\text{）} \\[6pt]
U_{\mathrm{DS}} &= V_{\mathrm{DD}} - I_{\mathrm{D}}(R_{\mathrm{D}} + R_{\mathrm{S}}) && \text{（输出回路 KVL 方程，求管压降以检验恒流区条件）}
\end{aligned}$$

### 动态分析
![[Pasted image 20261216143929.png]]
#### （1）电压放大倍数
$$A_{\mathrm{u}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = -g_{\mathrm{m}}(R_{\mathrm{D}} \parallel R_{\mathrm{L}})(\dot U_i就是\dot U_{gs})$$

#### （2）输入电阻
$$r_{\mathrm{i}} = \frac{U_{\mathrm{i}}}{I_{\mathrm{i}}} = R_{\mathrm{G}} + R_{\mathrm{G1}} \parallel R_{\mathrm{G2}}(R_G1和R_G2都是并联在G左端和地之间的)$$

#### （3）输出电阻
$$r_{\mathrm{o}} = \left.\frac{U_{\mathrm{o}}}{I_{\mathrm{o}}}\right|_{\substack{U_{\mathrm{i}}=0 \\ R_{\mathrm{L}}=\infty}} = R_{\mathrm{D}}$$
## 自给偏压电路
自给偏压电路采用耗尽型MOS，由于耗尽型无需确保较大栅极电位就自带导通沟道，所以无需$R_G1、R_G2$即可正常工作放大。这个
过程由右侧的$R_S$决定，漏极电流让其获得压降，使得$U_{\mathrm{GSQ}} = -I_{\mathrm{DQ}}R_{\mathrm{S}}$，只要确保大于夹断电压$U_{GS(off)}$即可
![[Pasted image 20261216144629.png|313]]
### 两种典型 MOSFET 共源极放大电路对比

| 对比维度                          | 分压式偏置电路                                                                                                                        | 自给偏压电路                                                                                                                             |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **适用管型**                      | **增强型 MOSFET**（如 N 沟道增强型）                                                                                                      | **耗尽型 MOSFET**（如 N 沟道耗尽型）                                                                                                          |
| **物理前提**                      | $U_{\mathrm{GS}}=0$ 时**无导电沟道**，需外加正偏压开启（$U_{\mathrm{GSQ}} > U_{\mathrm{GS(th)}} > 0$）                                          | $U_{\mathrm{GS}}=0$ 时**已存在原始沟道**，允许负偏压工作（$U_{\mathrm{GS(off)}} < U_{\mathrm{GSQ}} \le 0$）                                          |
| **偏置电路结构**                    | 需分压电阻 $R_{\mathrm{G1}}、R_{\mathrm{G2}}$ 抬高栅压，再经隔离电阻 $R_{\mathrm{G}}$ 接栅极                                                       | 无需分压支路，仅用单个电阻 $R_{\mathrm{G}}$ 直接接地                                                                                                |
| **栅极静态电位 $U_{\mathrm{GQ}}$**  | $U_{\mathrm{GQ}} = V_{\mathrm{DD}}\dfrac{R_{\mathrm{G2}}}{R_{\mathrm{G1}} + R_{\mathrm{G2}}}$                                  | $U_{\mathrm{GQ}} = 0$                                                                                                              |
| **栅源偏压公式 $U_{\mathrm{GSQ}}$** | $U_{\mathrm{GSQ}} = U_{\mathrm{GQ}} - I_{\mathrm{DQ}}R_{\mathrm{S}}$                                                           | $U_{\mathrm{GSQ}} = -I_{\mathrm{DQ}}R_{\mathrm{S}}$（靠源极压降自动产生负偏压）                                                                  |
| **恒流区转移特性**                   | $I_{\mathrm{DQ}} = I_{\mathrm{DO}}\left(\dfrac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(th)}}} - 1\right)^2$                            | $I_{\mathrm{DQ}} = I_{\mathrm{DSS}}\left(1 - \dfrac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(off)}}}\right)^2$                              |
| **输出回路 KVL**                  | $U_{\mathrm{DSQ}} = V_{\mathrm{DD}} - I_{\mathrm{DQ}}(R_{\mathrm{D}} + R_{\mathrm{S}})$                                        | $U_{\mathrm{DSQ}} = V_{\mathrm{DD}} - I_{\mathrm{DQ}}(R_{\mathrm{D}} + R_{\mathrm{S}})$                                            |
| **低频跨导 $g_{\mathrm{m}}$**     | $g_{\mathrm{m}} = \dfrac{2I_{\mathrm{DO}}}{U_{\mathrm{GS(th)}}}\left(\dfrac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(th)}}} - 1\right)$ | $g_{\mathrm{m}} = -\dfrac{2I_{\mathrm{DSS}}}{U_{\mathrm{GS(off)}}}\left(1 - \dfrac{U_{\mathrm{GSQ}}}{U_{\mathrm{GS(off)}}}\right)$ |
| **电压放大倍数 $A_{\mathrm{u}}$**   | $A_{\mathrm{u}} = -g_{\mathrm{m}}(R_{\mathrm{D}} \parallel R_{\mathrm{L}})$                                                    | $A_{\mathrm{u}} = -g_{\mathrm{m}}(R_{\mathrm{D}} \parallel R_{\mathrm{L}})$                                                        |
| **输入电阻 $r_{\mathrm{i}}$**     | $r_{\mathrm{i}} = R_{\mathrm{G}} + (R_{\mathrm{G1}} \parallel R_{\mathrm{G2}})$                                                | $r_{\mathrm{i}} = R_{\mathrm{G}}$                                                                                                  |
| **输出电阻 $r_{\mathrm{o}}$**     | $r_{\mathrm{o}} = R_{\mathrm{D}}$                                                                                              | $r_{\mathrm{o}} = R_{\mathrm{D}}$                                                                                                  |
相对于BJT而言，MOS的电路还是比较简单的^^

# 6.5 共漏极放大电路
和共集电极放大电路的特点非常相似！都是管子上方的电极直接接地，通过一种类似于上下折叠的方式来连接输入输出。在此与BJT对比一下。再强调一下，共谁只看**交流通路下输入地和输出地都连着的那端**，又由于输入地和输出地本身就连着，**所以只要连到输入地就行了。**
![[Pasted image 20261216145507.png|246]]![[Pasted image 20261216145535.png|215]]可以看到几乎是一模一样啊。就叫你源极输出器好了。

![[Pasted image 20261216145921.png]]
### 电压放大倍数

$$A_{u} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = \frac{g_{\mathrm{m}}(R_{\mathrm{S}} \parallel R_{\mathrm{L}})}{1 + g_{\mathrm{m}}(R_{\mathrm{S}} \parallel R_{\mathrm{L}})} \approx 1$$

输出电压与输入电压**相位相同**，放大倍数略小于 $1$，特征与 BJT 共集电极（射极输出器）完全对应。
### 输入电阻
$$r_{\mathrm{i}} = \frac{U_{\mathrm{i}}}{I_{\mathrm{i}}} = R_{\mathrm{G}} + R_{\mathrm{G1}} \parallel R_{\mathrm{G2}}$$
### 输出电阻
$$R_{\mathrm{o}} = R_{\mathrm{S}} \parallel \frac{1}{g_{\mathrm{m}}}$$
和BJT的区别（为什么不是只有$R_S$）：因为MOS是VCCS，在输入置零后，在输出端加一个外加电压$U_o$，就会出现$U_{gs}= -U_o$，于是微变等效电路里的VCCS就有电流了，所以会出现$\frac{1}{g_m}$项。

# 补充 共源级高频放大模型

![[Pasted image 20261219120133.png]]