Fórmules del RA1 i del RA2. Les de trifàsica valen per a sistemes equilibrats i sinusoidals.

## Ona sinusoidal

| Concepte | Fórmula |
| --- | --- |
| Freqüència | $f=\dfrac1T$ |
| Pulsació | $\omega=2\pi f$ |
| Valor eficaç | $V=\dfrac{V_{max}}{\sqrt2}$ |
| Valor mitjà d’un semicicle | $V_{med}=\dfrac{2V_{max}}{\pi}$ |

## Receptors i circuit RLC

| Concepte | Fórmula |
| --- | --- |
| Resistència | $R=\dfrac VI\qquad P=VI=RI^2=\dfrac{V^2}{R}$ |
| Reactància inductiva | $X_L=2\pi fL$ |
| Reactància capacitiva | $X_C=\dfrac{1}{2\pi fC}$ |
| Impedància sèrie | $\lvert Z\rvert=\sqrt{R^2+(X_L-X_C)^2}$ |
| Intensitat | $I=\dfrac{V}{\lvert Z\rvert}$ |
| Desfasament | $\varphi=\tan^{-1}\dfrac{X_L-X_C}{R}$ |
| Ressonància | $f_0=\dfrac{1}{2\pi\sqrt{LC}}$ |

## Potència

| Concepte | Monofàsic | Trifàsic |
| --- | --- | --- |
| Activa (W) | $P=VI\cos\varphi$ | $P=\sqrt3\,U_LI_L\cos\varphi$ |
| Reactiva (var) | $Q=VI\sin\varphi$ | $Q=\sqrt3\,U_LI_L\sin\varphi$ |
| Aparent (VA) | $S=VI$ | $S=\sqrt3\,U_LI_L$ |
| Relació | $S=\sqrt{P^2+Q^2}$ | $\cos\varphi=\dfrac PS$ |
| Condensador | $C=\dfrac{P(\tan\varphi-\tan\varphi')}{2\pi fV^2}$ | |

## Trifàsica

| Connexió | Tensió | Corrent |
| --- | --- | --- |
| Estrella | $U_L=\sqrt3\,U_F$ | $I_L=I_F$ |
| Triangle | $U_L=U_F$ | $I_L=\sqrt3\,I_F$ |

## Harmònics

| Concepte | Fórmula |
| --- | --- |
| Distorsió del corrent | $THD_I=\dfrac{\sqrt{I_2^2+I_3^2+\cdots}}{I_1}$ |
| Corrent eficaç | $I=I_1\sqrt{1+THD_I^2}$ |
| Factor de potència | $FP=\dfrac{\cos\varphi_1}{\sqrt{1+THD_I^2}}$ |
| Neutre | $I_N=3I_3$ (càrregues iguals, sense 9è ni superiors) |

## Seccions i curtcircuit

| Concepte | Monofàsic | Trifàsic |
| --- | --- | --- |
| Intensitat d’ús | $I_b=\dfrac{P}{U\cos\varphi}$ | $I_b=\dfrac{P}{\sqrt3\,U\cos\varphi}$ |
| Secció per caiguda de tensió | $S=\dfrac{2PL}{\gamma Ue}$ | $S=\dfrac{PL}{\gamma Ue}$ |
| Intensitat admissible | $I_z=I_{z0}F_tF_g$ | $I_b\le I_z$ |

| Concepte | Fórmula |
| --- | --- |
| Curtcircuit al final de la línia | $I_{cc}=\dfrac{0,8U}{R}$ |
| Curtcircuit que aguanta el cable | $I_{cc}=\dfrac{kS}{\sqrt t}$ |
| Terra en un esquema TT | $R_A\cdot I_{\Delta n}\le U_L$ |

## Màquines elèctriques
| Concepte | Fórmula i condicions |
| --- | --- |
| Força magnetomotriu | $\mathcal F=NI$ |
| Flux magnètic | $\Phi=BS\cos\theta$, amb $B$ uniforme |
| Inducció electromagnètica | $e=-N\,d\Phi/dt$ |
| Tensió en un conductor que es mou | $e=B\ell v$, tot perpendicular |
| Força sobre un conductor | $F=BI\ell\sin\alpha$ |
| Parell d’una bobina en un camp | $T=NBI\ell d\sin\theta$ |
| Conversió rpm a rad/s | $\omega_m=2\pi n/60$ |
| Potència mecànica útil | $P_u=T_u\omega_m$ |
| Parell útil | $T_u\approx9550P_u(\mathrm{kW})/n(\mathrm{rpm})$ |
| Rendiment del motor | $\eta=P_u/P_1$ |
| Potència trifàsica absorbida | $P_1=\sqrt3U_LI_L\cos\varphi$, sistema equilibrat sinusoidal |
| Sincronisme | $n_s=60f/p$, amb $p$ parells de pols |
| Freqüència de l’alternador | $f=pn/60$ |
| Lliscament | $s=(n_s-n)/n_s$ |
| Freqüència rotòrica | $f_r=sf$, en règim motor |
| Pèrdues rotòriques | $P_{Cu2}=sP_\delta$, model simplificat |
| Potència mecànica interna | $P_{mi}=(1-s)P_\delta$ |
| Motor de CC en règim permanent | $U=E+R_aI_a$, sense caiguda a les escombretes |
| Força contraelectromotriu | $E=k_e\Phi\omega_m$ |
| Parell electromagnètic de CC | $T_e=k_t\Phi I_a$ |
| Transformador ideal | $m=N_1/N_2=U_1/U_2=I_2/I_1$ |
| Impedància referida al primari | $Z'_2=m^2Z_2$ |
| Estrella | $U_F=U_L/\sqrt3$ |
| Triangle | $U_F=U_L$ |
| Escalfament des de l’ambient | $\Delta\theta(t)=\Delta\theta_\infty(1-e^{-t/\tau})$ |
| Refredament simple | $\Delta\theta(t)=\Delta\theta_0e^{-t/\tau_c}$ |
