# 6.1 共射放大电路
## 6.1.1 共射放大电路的结构
- 回顾：晶体管工作在放大区的条件：发射结正偏，集电结反偏，也就是$U_{\mathrm{B}} > U_{\mathrm{C}} > U_{\mathrm{E}}$
### 共射放大电路的基本结构
![[Pasted image 20261211113909.png|226]]
#### 双电源共射放大电路
- 晶体管射极**直接接地**，与输入输出端的地相连，因此“共射”
- 静态工作点：$V_{\mathrm{BB}}$专门负责让发射结正偏，右侧 $V_{\mathrm{CC}}$（满足 $V_{\mathrm{CC}} > V_{\mathrm{BB}}$）经 $R_{\mathrm{C}}$ 专门负责使集电结反向偏置。

![[Pasted image 20261213212828.png|235]]
#### 单电源共射放大电路
- 依旧是晶体管射极接地，并和输入输出共地
- 静态工作点：$V_{\mathrm{CC}}$通过$R_B$和$R_C$连到晶体管基极和集电极，连到基极的维持发射结正偏，通过控制$R_B$和$R_C$的大小来控制集电结反偏。具体满足如下关系：
    $$V_{CC} - \beta \frac{V_{CC}}{R_B} R_C > U_{BEQ} \implies \frac{R_B}{R_C} > \beta$$
    （实际过程一般满足$R_B$远大于$R_C$）
## 6.1.2 放大电路的静态分析
- 放大电路仅直流电源作用时称为**静态**

![[Pasted image 20261213213935.png]]
- 如何实现到静态的转换？
    1. 信号源$u_s=0$，保留$R_s$；
    2. 电容在直流状态下视作开路；
    3. 电感在直流状态下视作短路（忽略内阻）。

![[Pasted image 20261213214557.png|389]]
- 对于基极和集电极两条支路分别列KVL可得到如下两个方程：$V_{CC} = I_C R_C + U_{CE}$，$V_{CC} = I_B R_B + U_{BE}$。处理之后就是图中的两条曲线，分别是晶体管的输入特性&输出特性。
- 交点就是静态工作点。

上图中，处理后得到的两直线方程是：
$$I_B = -\frac{1}{R_B} U_{BE} + \frac{V_{CC}}{R_B}\tag{1}$$
$$I_C = -\frac{1}{R_C} U_{CE} + \frac{V_{CC}}{R_C}\tag{2}$$
因为建立静态工作点的时候要保证Q点精准地落在放大区，同时留出给交流信号的余裕，，所以**确定Q的精确位置和知道怎么调节Q的位置**很重要。下面用图像法解决这一问题。主要针对三个变量$R_B、V_\mathbf{CC}和I_B$。
1. $V_\mathbf{CC}和R_C$不变，$R_B$增大，由$(1)$式知$I_B$减小。根据晶体管输出特性规律就可以知道图线会下移，交点向右下截止区平移。
    ![[Pasted image 20261213222823.png|219]]

2. $V_\mathbf{CC}和R_B$不变，$R_C$增大，由$(2)$知，斜率绝对值变小，截距变小，$I_B$不变，所以静态工作点在同一曲线上向左侧饱和区移动。
    ![[Pasted image 20261213223248.png|221]]

3. $R_\mathbf{C}和R_B$不变，$V_\mathbf{CC}$减小，由$(2)$知，斜率绝对值不变，截距减小，直线往左下方平移，Q往左下方截止区平移。
    ![[Pasted image 20261213223554.png|224]]
## 6.1.3 放大电路的动态分析
### 传统共射放大电路
- 放大电路在有输入信号时的工作状态称为动态。是在静态值确定后，分析交流信号的情况。

![[Pasted image 20261213224429.png]]
- 在设置好静态工作点之后怎么转换成交流电路？
    1. 大容量电容视作短路；
    2. ==🟣***无内阻直流电源也视为短路。包括V_cc***==

e.g.1
![[Pasted image 20261213225102.png]]
原电路中$R_C$起到两个作用，限流（直流上）和**把晶体管的电流信号转化为电压信号**（交流上）。如果失去$R_C$晶体管集电极输出的电流会直接被$V_\mathbf{CC}$短路到地，电路失去放大能力输出恒为零。
- 有了$R_C$之后，在集电极看来就有一个$R_C$和$R_L$并联的负载，不会直接被短路到地了。
#### 微变等效电路动态分析（传统共射）
为了便于分析，引入微变等效电路来取代晶体管。
![[Pasted image 20261213225632.png]]
##### 1、电压放大倍数
- 从微变等效电路也能看出，晶体管的本质就是一个电流控制电流源（CCCS），对基极电流起到放大作用。

$$A_{\mathrm{u}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = \frac{-\beta \dot{I}_{\mathrm{b}}(R_{\mathrm{C}} // R_{\mathrm{L}})}{\dot{I}_{\mathrm{b}} r_{\mathrm{be}}} = -\beta \frac{(R_{\mathrm{C}} // R_{\mathrm{L}})}{r_{\mathrm{be}}} = -\beta \frac{R_{\mathrm{等效负载}}}{r_{\mathrm{be}}}$$
- 若输出端开路$(R_{\mathrm{L}} = \infty)\text{，则} \quad A_{\mathrm{u}} = -\beta \frac{R_{\mathrm{C}}}{r_{\mathrm{be}}}$。
- 带负载后，电压放大倍数$A_{\mathrm{u}} \downarrow \text{。}$（负载由$R_C$变成$R_\mathbf{等效负载}$）

![[Pasted image 20261214155421.png|173]]
- 定义源电压放大倍数$A_\mathbf{us}$如下

$$A_{\mathrm{us}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{s}}} = \frac{\dot{U}_{\mathrm{i}}}{\dot{U}_{\mathrm{s}}} \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = A_{\mathrm{u}} \frac{r_{\mathrm{i}}}{R_{\mathrm{s}} + r_{\mathrm{i}}}$$
##### 2、放大电路的输入电阻
$$r_{\mathrm{i}} = \frac{\dot{U}_{\mathrm{i}}}{\dot{I}_{\mathrm{i}}} = R_{\mathrm{B}} // r_{\mathrm{be}}，\text{若 } R_{\mathrm{B}} \gg r_{\mathrm{be}} \text{，则 } r_{\mathrm{i}} \approx r_{\mathrm{be}}$$
##### 3、放大电路的输出电阻
![[Pasted image 20261214155905.png|209]]
可用外加电压法求$r_0$，有如下关系：
$$r_{\mathrm{o}} = \left. \frac{U_{\mathrm{o}}}{I_{\mathrm{o}}} \right|_{\begin{subarray}{l} U_{\mathrm{S}} = 0 \\ R_{\mathrm{L}} = \infty \end{subarray}} = R_{\mathrm{C}}$$
##### 动态分析过程
基极射极电位差$u_\mathbf{be}$=$U_\mathbf{beQ}+U_\mathbf{im}sin\omega t$,也就是直流分量加上交流正弦量。
![[Pasted image 20261214164350.png]]
当$u_\mathbf{be}$在$U_\mathbf{beQ}$附近震荡的时候，工作点也在Q附近震荡，引起$i_B$上下震荡。
![[Pasted image 20261214164502.png|446]]
由于$i_c=\beta i_b$，$i_c$自然也在直流分量附近上下震荡，导致转化为电压信号后$U_\mathbf{CE}$也在震荡。
- 在交流不接负载时候，输出的直线斜率就是$-1/R_c$，和直流状态相同，故沿这条过静态工作点Q的直流直线上下震荡。

![[Pasted image 20261214164656.png|387]]
##### 用图解法分析非线性失真
非线性失真的本质：由于实际电压使得晶体管无法工作在放大区，导致输出信号发生错误。
1. 静态工作点偏低导致**截止**失真
    ![[Pasted image 20261214165928.png|231]]
    当交流信号到负半区的时候，$U_\mathbf{be}$小于开启电压，导致晶体管截止

2. 静态工作点偏高导致**饱和**失真
    ![[Pasted image 20261214170747.png|211]]
    当交流信号到正半区的时候，$U_\mathbf{be}$大于饱和电压，使得集电结正偏导致晶体管饱和，无法放大

3. 输入信号过大引起失真
    3=1+2，就是交流信号过低截止，交流信号过高饱和，两头堵。

4. 最大不失真输出电压
    很容易想到应该等于静态工作点与两侧极值之间的距离
    - 左侧最小值->饱和区，为饱和压降$U_\mathbf{CES}$，低于它就会饱和
    - 右侧最大值->由KVL决定，$u_{\mathrm{CE}} = V_{\mathrm{CC}} - i_C R_C$，由于$i_c$方向确定，因此$u_\mathbf{ce}$最大值就是$V_\mathbf{CC}$
    所以输出电压峰值就是
    $$U_{om} = \min\left(U_{\mathrm{CEQ}} - U_{\mathrm{CES}},\ V_{\mathrm{CC}} - U_{\mathrm{CEQ}}\right)$$
    - 当带载时，输出直线斜率发生变化，变成了并联等效负载，于是右侧最大电压也被负载限位到$I_\mathbf{CQ}*R_\mathbf{等效负载}$
    所以带载输出电压峰值就是
    $$U_{om} = \min\left(U_{\mathrm{CEQ}} - U_{\mathrm{CES}},\ I_{\mathrm{CQ}} R'_L\right)$$
### 分压式偏置电路
为什么要这么改进？
- 对于上方所述的传统偏置电路而言面临一个严峻问题，就是当温度上升时候会发生晶体管性质的变化（穿透电流 $I_{\mathrm{CEO}}$ 增大、电流放大倍数 $\beta$ 增大、发射结开启电压 $U_{\mathrm{BE}}$ 减小），从而导致放大倍数乱飘甚至失真，**于是改造出了分压式偏置电路，自动调整静态工作点来适应温度的变化。**

![[Pasted image 20261214174142.png|364]]
- **改造 1：基极接分压电阻 $R_{B1}、R_{B2}$ —— 把基极电位 $U_{\mathrm{BQ}}$ 死死钉住**
    - 只要设计时满足流过分压支路的电流远大于基极电流（$I_2 \gg I_B$，工程上一般取 $I_2 \approx (5\sim 10)I_B$），基极电位就只由电阻分压决定，与温度和管子参数无关：
        $$U_{\mathrm{BQ}} \approx \frac{R_{B2}}{R_{B1} + R_{B2}} V_{\mathrm{CC}}$$
- **改造 2：发射极串入电阻 $R_E$ —— 引入直流电流负反馈，自动把电流压回来**
    - 有了固定的 $U_{\mathrm{BQ}}$ 和发射极电阻 $R_E$，一旦温度升高企图让 $I_C$ 增大，电路会自动触发一条**自我抑制的负反馈链条**：
        $$\text{温度} \uparrow \;\longrightarrow\; I_C \uparrow \;\longrightarrow\; I_E \uparrow \;\longrightarrow\; U_E (= I_E R_E) \uparrow \;\xrightarrow{U_{\mathrm{BQ}}\text{不变}}\; U_{\mathrm{BE}} (= U_{\mathrm{BQ}} - U_E) \downarrow \;\longrightarrow\; I_B \downarrow \;\longrightarrow\; I_C \downarrow$$
    - 结果就是，任何外界因素想让 $I_{\mathrm{CQ}}$ 变大，都会被 $R_E$ 自动按回去，最终静态工作点被牢牢稳在 $I_{\mathrm{CQ}} \approx I_{\mathrm{EQ}} = \frac{U_{\mathrm{BQ}} - U_{\mathrm{BE}}}{R_E}$。
#### 直流通路分析
![[Pasted image 20261214180033.png|197]]![[Pasted image 20261214181100.png|244]]
关系如上，其中$U_\mathbf{BQ}$是B对地电压，$U_\mathbf{BE}$是三极管BE级间压降。
#### 微变等效电路分析
![[Pasted image 20261214181335.png]]
1. 电压放大倍数
    对E点列KCL，可得$I_B+I_C=I_E$，反映到微变图中，就是$I_E=(1+\beta)I_B$
    于是有电压放大倍数
    $$A_u = \frac{\dot{U}_o}{\dot{U}_i} = \frac{-\beta \dot{I}_b (R_C \parallel R_L)}{\dot{I}_b r_{be} + (1+\beta)\dot{I}_b R_E} = -\beta \frac{R'_L}{r_{be} + (1+\beta)R_E}$$
    在此时，由于引入$R_E$来形成负反馈稳定直流静态工作点，导致交流信号也被负反馈拉低，严重拉低了放大倍数（$A_u$中的$(1+\beta)R_E$项），所以可以引入旁路电容隔直流通交流，让交流信号不再被拉低。
    ![[Pasted image 20261215145535.png|159]]![[Pasted image 20261215145548.png|257]]
    此时，电压放大倍数回到$A_u = -\frac{\beta R'_L}{r_{be}}$

2. 输入电阻
    - 有旁路电容：$r_i=R_\mathbf{B1}//R_\mathbf{B2}//R_\mathbf{be}$
    - 无旁路电容：$r_i=R_\mathbf{B1}//R_\mathbf{B2}//[R_\mathbf{be}(1+\beta)R_E]$
        - *可以看到，由于集电极相当于CCCS，让$R_E$的“等效阻值”变成了*($1+\beta)R_E$

3. 输出电阻
    - 有无旁路电容均为$R_C$
        - 原因：求输出电阻时输入置零，导致$I_B$恒为零，CCCS恒为零，有无$R_E$不影响压降。
### 对放大电路的其他改进
1. 有源负载放大电路
    ![[Pasted image 20261215151154.png|340]]
    以晶体管$T_2$取代集电极的限流电阻，并和右侧二极管接法的晶体管$T_3$并联，实现稳定静态工作点。当交流小信号来临，$T_2$工作在放大区特性几乎水平，这意味着极微小的电流变化就会带来剧烈的电压变化，从而让等效的集电极电阻大大上升，而不影响电路的其他功能。由放大倍数表达式$-\frac{\beta R_C}{r_{be}}$，此时放大倍数变为:
    $$A_u = -\frac{\beta (r_{ce1} \parallel r_{ce2})}{r_{be}} \approx -\frac{\beta r_{ce2}}{2 r_{be}}(r_\mathbf{ce2}>>R_C)$$

2. 复合管共射放大电路
    ![[Pasted image 20261215151747.png|205]]
    本质和传统经典放大电路没有任何区别，只是复合管后等效的管子参数变成复合参数了。
    $$\dot{I}_{\mathrm{c}} \approx \beta_1 \beta_2 \dot{I}_{\mathrm{b1}}$$

    $$\begin{aligned}
    \dot{U}_{\mathrm{i}} &= \dot{I}_{\mathrm{b1}} r_{\mathrm{be1}} + \dot{I}_{\mathrm{b2}} r_{\mathrm{be2}} = \dot{I}_{\mathrm{b1}} r_{\mathrm{be1}} + \dot{I}_{\mathrm{b1}} (1 + \beta_1) r_{\mathrm{be2}} \\
    &= \dot{I}_{\mathrm{b1}} \left[ r_{\mathrm{be1}} + (1 + \beta_1) r_{\mathrm{be2}} \right]
    \end{aligned}$$

    $$\dot{U}_{\mathrm{o}} = -\beta_1 \beta_2 \dot{I}_{\mathrm{b1}} (R_{\mathrm{c}} \parallel R_{\mathrm{L}})$$
    $$A_{\mathrm{u}} \approx -\frac{\beta_1 \beta_2 (R_{\mathrm{c}} \parallel R_{\mathrm{L}})}{r_{\mathrm{be1}} + (1 + \beta_1) r_{\mathrm{be2}}}$$
    $$r_{\mathrm{i}} = R_b \parallel \left[ r_{\mathrm{be1}} + (1 + \beta_1) r_{\mathrm{be2}} \right]$$
## 6.1.4 放大电路的频率响应
由于放大电路里面电容的存在，导致在不同频率下放大电路的响应有差别，具体分为以下三个部分：
1. 中频区，此时工作最正常，小电容视为断路，大电容视为短路，与以上分析相同

2. 高频区，此时外部大电容（耦合电容、旁路电容等）全部视为导线短路，但是晶体管内部的结电容太小，此时容抗变小，从断路变成不可忽略的电容，产生影响，因此引入$\pi$模型来刻画高频下结电容的影响。
    ![[Pasted image 20261215162048.png|271]]![[Pasted image 20261215163148.png|257]]
    由于跨在输入 $b'$ 和输出 $c$ 之间的 $C_\mu$，两端电位都在变，不好确定分压，于是根据化归原则，尝试用等效原理把这个连起来输入输出端的电容等效回两侧，让电路回归原本左右解耦的状态。下面展示等效的方法：
    - 先算b侧的等效，那就要从b侧看进去，把右侧$U_o$置零。可以看到电容 $C_\mu$ 两端的总电压差为：$\dot{U}_{b'c} = \dot{U}_{b'e} - \dot{U}_o = \dot{U}_{b'e} - (-g_m R'_L \dot{U}_{b'e}) = (1 + K)\dot{U}_{b'e}$，假设$b'$ 与地之间接一个接地电容 $C_{\mu 1}$，那么从$b'$流入$C_\mu$里的电流必然要等于流入 $C_{\mu 1}$的。所以有
        $$\dot{I}_{\mu 1} = j\omega C_{\mu 1} \dot{U}_{b'e}$$
        $$\dot{I}_\mu = j\omega C_\mu \dot{U}_{b'c} = j\omega C_\mu (1 + K)\dot{U}_{b'e} = j\omega \Big[(1 + K)C_\mu\Big] \dot{U}_{b'e}$$
        $$C_{\mu 1} = (1 + K)C_\mu = (1 + g_m R'_L)C_\mu$$
        于是总等效输入电容就是$C'_\pi = C_\pi + C_{\mu 1} = C_\pi + (1 + g_m R'_L)C_\mu$
    - 再看c侧，用跟刚刚同样的方法可以导出
        $$C_{\mu ''} = \left(1 + \frac{1}{K}\right)C_\mu \approx C_\mu \quad (\text{因为 } K = g_m R'_L \gg 1)$$
        为什么$C_{\mu''}$可以忽略？——因为等效负载$R_L'$和$C_\mu$都太小，二者形成的极点频率（一阶滤波波特图发生转折衰减的频率）太大，超过了截止上限频率，于是可以忽略。
        
    确定完这部分后，会发现等效电路引入了两个新参数，$g_m$和$C_\pi$。这两个参数无法从管子的手册中获取，于是要自己想办法算出来。
	- 对于$g_m$，其实是转化成了和MOS管类似的想法，借用了MOS的跨导这个物理量。由于在中低频使用的电流源等效和高频使用的电压源等效理论上应该是等价的，所以满足这样的关系：
		$$\beta_0 \dot{I}_b = g_m \dot{U}_{b'e} \implies g_m = \beta_0 \frac{\dot{I}_b}{\dot{U}_{b'e}} = \frac{\beta_0}{r_{b'e}}$$
		又因为$r_{b'e} = (1 + \beta_0)\frac{U_T}{I_E}$，于是可以导出
		$$g_m \approx \frac{I_E}{U_T} \approx \frac{I_{\mathrm{CQ}}}{U_T}$$
		这说明只要算出静态工作点$I_{CQ}$，除以热电压$U_T \approx 26\ \text{mV}$就可以算出$g_m$。
	- 对于$C_\pi$，在经过上面的等效之后，可以把$C_\pi$和$C_\mu'$等效为一个电阻$C_\pi'$。这个电阻的计算使用从频率倒推的方法，由于这个结电容Cpi在手册里一般没有，所以需要从已知的特征频率$f_T$，跨导$g_m$和集电结电容$C_\mu$来推出。那也就要从频率的关系来推导，由于推导过程太复杂，只放出ai解释。（$\omega =2\pi f$真的有点难记）
		- **用复阻抗分流求控制电压 $\dot{U}_{b'e}$**：
		    $$\dot{U}_{b'e} = \dot{I}_b \cdot \left(r_{b'e} \parallel \frac{1}{j 2\pi f (C_\pi + C_\mu)}\right) = \frac{r_{b'e}}{1 + j 2\pi f r_{b'e}(C_\pi + C_\mu)} \dot{I}_b$$
		- **代入受控源 $\dot{I}_c = g_m \dot{U}_{b'e}$，写出随频率变化的 $\dot{\beta}(jf)$**：
			$$\dot{\beta}(jf) = \frac{\dot{I}_c}{\dot{I}_b} = \frac{g_m r_{b'e}}{1 + j 2\pi f r_{b'e}(C_\pi + C_\mu)} = \frac{\beta_0}{1 + j 2\pi f r_{b'e}(C_\pi + C_\mu)}$$
		    - 当频率继续升高到 $f \gg f_\beta$ 时，分母里的 $1$ 可忽略，$\vert{}\dot{\beta}(jf)\vert{} \approx \frac{\beta_0 f_\beta}{f}$。
			- 手册定义 $\vert{}\dot{\beta}(jf_T)\vert{} = 1$ 时的频率为**特征频率 $f_T$**，即 $f_T = \beta_0 f_\beta$。
			- 把 $f_\beta = \frac{1}{2\pi r_{b'e}(C_\pi + C_\mu)}$ 代入，并利用 $g_m = \frac{\beta_0}{r_{b'e}}$ 化简：
			    $$f_T = \frac{\beta_0}{2\pi r_{b'e}(C_\pi + C_\mu)} = \frac{g_m}{2\pi (C_\pi + C_\mu)}$$
			- 直接移项解出 $C_\pi$（用 **$g_m$、$f_T$、$C_\mu$** 表示）：
			    $$C_\pi = \frac{g_m}{2\pi f_T} - C_\mu$$
![[Pasted image 20261215192808.png|223]]
波特图如上，和一阶低通滤波的波特图几乎一样，只是电压放大倍数$A_u$变成了$\beta$。所有遵循的特性都一样，再复习一次：
	1. $f < f_\beta$，低频通带：电容近似断路，此时$\beta$为直流是$\beta_0$
	2. $f = f_\beta$，共射截止频率：实际放大倍数 $\vert{}\dot{\beta}\vert{}$ 下降为低频值 $\beta_0$ 的 **$\frac{1}{\sqrt{2}} \approx 0.707$ 倍**（在波特图上对应比平顶低 **$3\text{ dB}$**）这里画出的折线波特图实际上为近似。
	3. $f > f_\beta$，高频衰减：增益折线以 **$-20\text{ dB/十倍频}$** 的固定斜率直线向下掉（频率每升高 $10$ 倍，放大倍数 $\vert{}\dot{\beta}\vert{}$ 就缩小为原来的 $\frac{1}{10}$）。
	4.$f = f_T$，特征频率：使晶体管失去电流放大能力（放大倍数降为 $1$ 倍）的极限频率，且满足 $f_T \approx \beta_0 f_\beta$。
分贝的物理意义：+20$\text dB$对应电路扩大10倍，相反负值对应缩小到十分之一。-3$\text dB$对应0.707倍，也就是$f_\beta$处。
### 三频段分析
在解决了以上参数的求解和特性后，终于可以开始三频段分析了。
![[Pasted image 20261215194942.png|364]]
1. 中频区
	对于中频区，右侧耦合电容视为短路，左侧结电容视为断路，等效电路图如下。
	![[Pasted image 20261215194954.png|329]]![[Pasted image 20261215195204.png|262]]
	不难推导出电压放大倍数，以及波特图如上。
	$$A_{\mathrm{um}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = \frac{-g_{\mathrm{m}}\dot{U}_{\mathrm{b'e}}(R_{\mathrm{C}} \parallel R_{\mathrm{L}})}{\dot{U}_{\mathrm{b'e}}\left(\dfrac{r_{\mathrm{be}}}{r_{\mathrm{b'e}}}\right)} = -g_{\mathrm{m}}\frac{r_{\mathrm{b'e}}(R_{\mathrm{C}} \parallel R_{\mathrm{L}})}{r_{\mathrm{be}}} = -\beta_0\frac{R_{\mathrm{C}} \parallel R_{\mathrm{L}}}{r_{\mathrm{be}}}$$
	可以看到由于中频段没有电容在作用，和直流没有什么区别。
2. 低频区
	对于低频区，耦合电容无法视为短路，结电容依旧断路，等效电路图如下
	![[Pasted image 20261215195346.png|309]]![[Pasted image 20261215195406.png|215]]
	由于输入端电压$U_{be}'$仅由电阻分压关系决定，所以要求放大倍数只需关注右侧，右侧经等效后可以变成如右图的简单RC电路。
	对右侧电路用KVL再加上左侧的分压关系就能得到$U_o$和$U_i$如下：
	$$\dot{U}_o = -g_m \dot{U}_{b'e} R_{\mathrm{C}} \frac{R_{\mathrm{L}}}{R_{\mathrm{C}} + R_{\mathrm{L}} + \dfrac{1}{j\omega C_2}}$$
	所以$$A_{\mathrm{uL}} = -g_{\mathrm{m}}\frac{r_{\mathrm{b'e}}}{r_{\mathrm{be}}}\frac{R_{\mathrm{C}} \parallel R_{\mathrm{L}}}{1 + \dfrac{1}{j\omega C_2 (R_{\mathrm{C}} + R_{\mathrm{L}})}} = A_{\mathrm{um}}\frac{j\omega C_2 (R_{\mathrm{C}} + R_{\mathrm{L}})}{1 + j\omega C_2 (R_{\mathrm{C}} + R_{\mathrm{L}})}=A_{um} \cdot \frac{j\dfrac{f}{f_{\mathrm{L}}}}{1 + j\dfrac{f}{f_{\mathrm{L}}}}$$
	其中$f_{\mathrm{L}} = \dfrac{1}{2\pi(R_{\mathrm{C}} + R_{\mathrm{L}})C_2}$。为低频的下限截止频率。依旧是$f_L=f$是有0.707倍关系。
	由于此时右图等效电路为高通特性，于是有电阻电压超前相移（中频时反相输出叠加一个超前）$$\varphi = -180^\circ + \left(90^\circ - \arctan\frac{f}{f_{\mathrm{L}}}\right)$$
	对于电容对于相位的阻碍，做补充如下：电容的电流会始终超前于自身的电压变化（来源于电流的微分关系），但是输出的相位变化取决于电容和电阻的拓扑关系，在高通滤波中，电阻和电容串联，于是电流超前，电阻和电容共享电流，电压就超前。在低通滤波中，电容电阻并联，二者共享电压，所以电压落后。二者最大相移都是90°（仍然是微分关系决定）。
	
	波特图：
	![[Pasted image 20261215201007.png|388]]
3. 高频区
	对于高频区，右侧耦合电容视为短路，左侧结电容无法忽略，等效电路图如下。
	![[Pasted image 20261215201205.png|319]]![[Pasted image 20261215201218.png|272]]
	和低频区推导的思路完全一致，对电源戴维南等效后用分压关系写出$U_o$和$U_i$的关系。
	$$A_{\mathrm{uH}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{U}_{\mathrm{i}}} = -g_{\mathrm{m}}\frac{r_{\mathrm{b'e}}}{r_{\mathrm{be}}} \cdot \frac{\dfrac{1}{j\omega C'_{\pi}}}{R + \dfrac{1}{j\omega C'_{\pi}}} \cdot (R_{\mathrm{C}} \parallel R_{\mathrm{L}})= A_{um} \cdot \frac{1}{1 + j\dfrac{f}{f_{\mathrm{H}}}}$$
	其中$f_{\mathrm{H}} = \frac{1}{2\pi R C'_\pi}$。也就是上限截止频率，波特图的转折点。依旧是$f_H=f$是有0.707倍关系。
	同样的由于左侧等效于一个低通滤波，有$$\varphi = -180^\circ \underbrace{- \arctan\frac{f}{f_{\mathrm{H}}}}_{\text{附加滞后相移 } \Delta\varphi}$$
	体现低通的电压滞后特性。
4. 于是我们就迎来了全频段大汇总：
	- 从等效电路可以看出，外加耦合电容影响低频特性，极间电容影响高频特性。
	- 从低频高频的截止频率，一样可以看出这两种影响
		$$f_{\mathrm{H}} = \frac{1}{2\pi R C'_{\pi}} \qquad f_{\mathrm{L}} = \frac{1}{2\pi (R_{\mathrm{C}} + R_{\mathrm{L}}) C_2}$$
		波特图如下
		![[Pasted image 20261215203012.png|282]]
	在低频区（$f \sim f_{\mathrm{L}}$），由于 $f \ll f_{\mathrm{H}}$，高频低通因子 $\frac{1}{1 + j\frac{f}{f_{\mathrm{H}}}} \approx 1$，在高频区（$f \sim f_{\mathrm{H}}$），由于 $f \gg f_{\mathrm{L}}$，低频高通因子 $\frac{j\frac{f}{f_{\mathrm{L}}}}{1 + j\frac{f}{f_{\mathrm{L}}}} \approx 1$；，在中频区（$f_{\mathrm{L}} \ll f \ll f_{\mathrm{H}}$），上面两个因子都近似等于 $1$。
	于是可以把**中频基准值 $A_{um}$ 同时乘以低频高通因子和高频低通因子**，导出全频带放大倍数：$$\dot{A}_u = \frac{\dot{U}_o}{\dot{U}_i} = A_{um} \cdot \frac{j\dfrac{f}{f_{\mathrm{L}}}}{1 + j\dfrac{f}{f_{\mathrm{L}}}} \cdot \frac{1}{1 + j\dfrac{f}{f_{\mathrm{H}}}} = A_{um}\frac{j\dfrac{f}{f_{\mathrm{L}}}}{\left(1 + j\dfrac{f}{f_{\mathrm{L}}}\right)\left(1 + j\dfrac{f}{f_{\mathrm{H}}}\right)}$$
	同时有增益带宽积：$$\text{GBW} = \vert{}A_{um}\vert{} \cdot f_{\mathrm{bw}} =\text{常数}$$
#### 多耦合电容
多耦合电容分析可使用类似叠加原理的东西，分别写出所有耦合电容的低频截止频率，然后若有某下限频率远高于其他的，那么认为整个电路的下限频率就是它（木桶效应）。
![[Pasted image 20261215203731.png|456]]

# 6.2 共集放大电路
适合做**多级放大电路的输入级**，**输出级/功率缓冲级**，高频响应极好（几乎无密勒效应），上限截止频率 $f_{\mathrm{H}}$ 远高于共射电路。**共集只放大电压，不放大电流**。
### 电路结构
![[Pasted image 20261215212232.png|331]]
虽然晶体管的集电极并没有直接和输出端连在一起，但是对于交流通路而言，$+V_{CC}$就是地，所以上端集电极连到地就相当于连到了底下射极的地，于是和输出端相连。
- 判断“共谁”，看的不是物理导线把哪个电极直接焊到了输出端，而是**在交流通路里，哪个电极成了“输入信号地线”和“输出信号地线”的公共连接点**。
- 由于共集电路从射极和地之间取输出电压，于是又称为射极输出器。
### 电压放大倍数
把共集画的好看一些就是：
![[Pasted image 20261215212523.png|304]]![[Pasted image 20261215212536.png|316]]
等效电路如右，于是可直接根据电路关系列KVL写出电压放大倍数
$$A_{\mathrm{u}} =\frac{\dot U_o}{\dot U_i} =\frac{(1+\beta)(R_{\mathrm{E}} \parallel R_{\mathrm{L}})}{r_{\mathrm{be}} + (1+\beta)(R_{\mathrm{E}} \parallel R_{\mathrm{L}})}$$
由于三极管放大倍数 $(1+\beta)$ 通常有几十到上百，使得 $(1+\beta)(R_{\mathrm{E}} \parallel R_{\mathrm{L}})$ 远大于发射结电阻 $r_{\mathrm{be}}$，所以使得$A_u \approx 1$，但恒小于$1$。电压未被放大，**可以看作电压跟随器**
### 输入电阻
![[Pasted image 20261215213711.png|258]]
$$r_i=\frac{\dot{U}_{\mathrm{i}}}{\dot{I}_{\mathrm{i}}} = \frac{\dot{U}_{\mathrm{i}}}{\dfrac{\dot{U}_{\mathrm{i}}}{R_{\mathrm{B}}} + \dfrac{\dot{U}_{\mathrm{i}}}{r_{\mathrm{be}} + (1 + \beta)(R_{\mathrm{E}} \parallel R_{\mathrm{L}})}}$$
共射放大电路的输入电阻大致是$R_B//r_{be}$$(\text{通常只有 } 1 \sim 2\ \text{k}\Omega)$，而共集电路的输入电阻是$r_{\mathrm{i(共集)}} = R_{\mathrm{B}} \parallel \left[r_{\mathrm{be}} + (1 + \beta)(R_{\mathrm{E}} \parallel R_{\mathrm{L}})\right] \quad (\text{可达几十到几百 }\text{k}\Omega)$，远远大于共射输入电阻。
### 输出电阻
$$\begin{aligned}
r'_{\mathrm{o}} = \frac{\dot{U}_{\mathrm{o}}}{\dot{I}'_{\mathrm{o}}} &= \frac{\dot{U}_{\mathrm{o}}}{(1 + \beta)\dot{I}_{\mathrm{b}}} \\[8pt]
&= \frac{\dot{U}_{\mathrm{o}}}{(1 + \beta)\dfrac{\dot{U}_{\mathrm{o}}}{(R_{\mathrm{S}} \parallel R_{\mathrm{B}}) + r_{\mathrm{be}}}} \\[8pt]
&= \frac{(R_{\mathrm{S}} \parallel R_{\mathrm{B}}) + r_{\mathrm{be}}}{1 + \beta}
\end{aligned}$$
共射输出电阻是$r_{\mathrm{o(共射)}} = R_{\mathrm{C}} \quad (\text{通常几千欧，如 } 2 \sim 5\ \text{k}\Omega)$，而共集输出电阻是基极侧的总电阻被**缩小了 $(1 + \beta)$ 倍**后再与 $R_{\mathrm{E}}$ 并联：$r_{\mathrm{o(共集)}} = \frac{(R_{\mathrm{S}} \parallel R_{\mathrm{B}}) + r_{\mathrm{be}}}{1 + \beta} \parallel R_{\mathrm{E}} \quad (\text{通常仅几十欧，如 } 20 \sim 100\ \Omega)$，使得输出电阻很低。
# 6.3 共基放大电路

### 电路结构
![[Pasted image 20261215214359.png|334]]
基极接地并同时连接输入输出端，大部分特性与攻击恰好相反，输入电阻小，输出电阻大，适合放大，**只放大电压，不放大电流**（因为输入电流是已经放大了的$I_e$，$I_c < I_e$）。
## 输入电阻
![[Pasted image 20261215215215.png|302]]

$$r_{\mathrm{i}} = \frac{U_{\mathrm{i}}}{I_{\mathrm{i}}} = R_{\mathrm{E}} + \frac{r_{\mathrm{be}}}{1 + \beta}$$
共射放大电路的输入电阻大致是 $R_{\mathrm{B}} \parallel r_{\mathrm{be}}$（通常只有 $1 \sim 2\ \text{k}\Omega$），而共基电路的输入电阻在发射极侧**被缩小了 $(1 + \beta)$ 倍**后再与 $R_{\mathrm{E}}$ 并联：$r_{\mathrm{i(共基)}} = R_{\mathrm{E}} \parallel \dfrac{r_{\mathrm{be}}}{1 + \beta}$（通常仅几十欧，如 $10 \sim 50\ \Omega$），**远远小于共射输入电阻**。
## 输出电阻
$$r_{\mathrm{o}} = \left.\frac{U_{\mathrm{o}}}{I_{\mathrm{o}}}\right|_{\substack{U_{\mathrm{S}}=0 \\ R_{\mathrm{L}}=\infty}} = R_{\mathrm{C}}$$
共射输出电阻是 $r_{\mathrm{o(共射)}} = R_{\mathrm{C}}$（通常几千欧，如 $2 \sim 5\ \text{k}\Omega$），而共基输出电阻同样是集电极电阻：$r_{\mathrm{o(共基)}} = R_{\mathrm{C}}$（通常也是几千欧，如 $2 \sim 5\ \text{k}\Omega$），**与共射输出电阻基本相同，但远远大于共集输出电阻**。
