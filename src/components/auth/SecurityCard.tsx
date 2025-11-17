"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IoMdCheckmark } from "react-icons/io";
import { motion } from "motion/react";

type SecurityCardProps = {
  delay?: number;
  title?: string;
  subtitle?: string;
  emailValue: string;
  passwordValue: string;
  loading: boolean;
  error: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

const SCRAMBLED_STRINGS = [
  "6*7A0^!HIETD@6XS749%2$4L4RO$SH*8W#6OPLLF%WSKVI^PTT1PJUOS60EQL$*K53*Y#AK5GDM6XIWX79XR^DQOMEJF$F1ZNL*L0Z&#LJ4B$E97Q76VF0U#HY!37J5$GKCI0RMK$2P1F9JJYGVR@IAHYPZALXQMJ!519!GZTQSA$#BEXUYPSZ302Z*&DDWW!NI61S#!MAHJ0Y&3J8*EBIMM$#X%46NJ0*9P3L@UW5A8NCZX&98CQ75NL9XEH11NBB^E&LQ1YPZALMJ3DSUXBS9*DADQ7ND0SCI#HY!37J5$GKKAUGDYE@#8CBDUFA9#3EYGVR@IAHZCUKIYPZALX#3EYZX&98CQ75NL9XJ4B$E97Q76VF0LKU8S5KVSD9$#BEX2Z9HSABIU#CSDK@SN!",
  "Y4#!I*ZO1QCFU07QJFDVW#6$17$WW^#7MR5Q50I^2FFKJQW1&1%94ABU&$TX$RRTXT3P!4JPK3^A12&DQ15S08%Q^X*GUE761@6S5DA*HACX9@AS3B04YQ5*VD1*$XX9ECF4B9%O^^LGNDKT%FT2Y2SDC0M!GCNSPVWVNBAWEPT3Q2XK6M877&Q838ZWKGW8*SVG241H51EB2SU1QZL56OR44Q$95ZEDFOVS#AL@C%FEYKZEPI*F&EQUT^65O68J3Q9O^YACNTNVMAK4S#MRM!V@GOKPV0HO2IN$3501P^Y9K3UJ9%LFHMQTJK49A@&84HNFS9IYB@KMEBHIWPSD06$XL8@1A*5OMD!XW8#N7F&MM9R%6E&V&L$^J$8YMANP2TSIP3POYC!I!EER#JBFF",
  "4HM5$8&ZBKCL0G$2ZE7OAZHBUDZXDJW81WD7YDH7##HO7VM84J&@&PV^7YACYLRBWI2HDUW9@!I#H@3%HN%AD@!ED0FOPL#4N8X%LO31#T9N1!HWCAP9DY!KQ5AEMFLF6#DK#4AX70^HXSGH2Y1XJCALNF5XYZ0L28%THU@X&83MKC4R%LZ1J8B86NW1Z$Q8^6J6FP&%PXQ7#LUHV21UM^3K%LYDYO2KWZT!3&WB51UJXJ2Y8!$D7G54RUZEI78^G&1MD%8*5NGKU201%G@FY@CE8$4BG!YEBNCR0YLP@D!W@EU*3II2U8N^9*XZD^^R0BHBP7$7HV0P8F$!XVGWULL4YUDH#MQLQQE8A1&UW0HG42^SVEE3PP9XLURVKU8$OZ!0DV0X!@NHGNFG!I9KF",
  "IZE$@GCC&9OEB%@LLRX%IJ!VILBQ$%K#XALOTXTQD1%J82QSFUS512FRQHSO@#R#MK0C0@686S$XS1EPS0YLQ!%TL374LL#Y@DL4&1G85XA6S59K99DWZ8@LEVWAK94Y99VDSXS^V$71J092U2V#AB*@*45AZXIGVM^08V1&F1#!ST5PP7WBR*RE1SZ%UCJNMHP#^DJ0O1JAZIGPB7%V7DBQ^CKZ^6B^Q510BMK8Y3TA&@HZAHYCMG1J9Y1FOQ2TS3M$A@R%5^X$71W@N@%&W100&7768Q3!8V2F6K8#R^X!3VZ^GUHQ#3%BUSASCQL1#C4#AJ5RQJ1ITY%CZVD$$EZP!QRML2FOU%M9OH#17#I&H4SLS8U0E9%L^MDYEWYCUL*RXKYHKB$A7PZ10AB6^",
];

const SecurityCard = ({
  delay = 5000,
  title = "Reviewer & Admin Login",
  subtitle = "Sign in to manage mentor assignments and review premium PRs.",
  emailValue,
  passwordValue,
  loading,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: SecurityCardProps) => {
  const [animationKey, setAnimationKey] = useState(0);
  const delayTime = Math.max(delay, 5000);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey((prev) => prev + 1);
    }, delayTime);

    return () => clearInterval(interval);
  }, [delayTime]);

  return (
    <Securitycard
      key={animationKey}
      title={title}
      subtitle={subtitle}
      emailValue={emailValue}
      passwordValue={passwordValue}
      loading={loading}
      error={error}
      onEmailChange={onEmailChange}
      onPasswordChange={onPasswordChange}
      onSubmit={onSubmit}
    />
  );
};

export default SecurityCard;
export { SecurityCard };

type SecuritycardProps = {
  title: string;
  subtitle: string;
  emailValue: string;
  passwordValue: string;
  loading: boolean;
  error: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

const Securitycard = ({
  title,
  subtitle,
  emailValue,
  passwordValue,
  loading,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: SecuritycardProps) => {
  return (
    <div
      className={cn(
        "relative isolate w-full max-w-xl md:max-w-3xl overflow-hidden rounded-3xl border",
        "bg-white text-neutral-900 shadow-[0_24px_80px_-40px_rgba(6,182,212,0.9)]",
        "dark:border-white/10 dark:bg-neutral-950 dark:text-white",
        "md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]",
      )}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-transparent to-cyan-50 dark:from-[#031b1d] dark:via-transparent dark:to-[#01060a]" />
        <div className="absolute -left-16 top-24 h-40 w-40 rounded-full bg-teal-400/20 blur-[90px] dark:bg-teal-500/20" />
        <div className="absolute bottom-[-40px] right-[-40px] h-48 w-48 rounded-full bg-emerald-400/20 blur-[100px] dark:bg-emerald-500/15" />
      </div>

      <section className="relative z-10 border-b border-neutral-200/70 bg-white/95 p-6 backdrop-blur md:border-b-0 md:border-r md:border-neutral-200/70 dark:border-white/10 dark:bg-neutral-900/95 dark:md:border-white/10">
        <form
          id="aryanvbw-login"
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="relative mb-1 h-16 w-12 overflow-hidden rounded-2xl border border-white/40 bg-white/80 shadow-md backdrop-blur dark:border-white/10 dark:bg-white/10">
              <FaceCard />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-emerald-600 dark:text-emerald-300">
              Sign in
            </p>
            <h3 className="mt-1 text-xl font-semibold text-neutral-900 dark:text-white">
              {title}
            </h3>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Use your AryanVBW credentials to access the reviewer & admin tools.
            </p>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input
              type="email"
              required
              value={emailValue}
              onChange={(e) => onEmailChange(e.target.value)}
              autoComplete="email"
              className="h-11 rounded-2xl border border-neutral-200 bg-white/90 px-3 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:focus:ring-emerald-500/30"
              placeholder="you@example.com"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input
              type="password"
              required
              value={passwordValue}
              onChange={(e) => onPasswordChange(e.target.value)}
              autoComplete="current-password"
              className="h-11 rounded-2xl border border-neutral-200 bg-white/90 px-3 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-neutral-900 dark:text-white dark:focus:ring-emerald-500/30"
              placeholder="••••••••"
            />
            <p className="mt-1 text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
              Only sign in from trusted AryanVBW devices. Never share your password externally.
            </p>
          </label>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-2xl border border-red-500/40 bg-red-50/80 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex h-11 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-70 dark:focus-visible:ring-offset-neutral-950"
          >
            {loading ? 'Signing in…' : 'Sign in securely'}
          </button>
        </form>
      </section>

      <section className="relative z-10 flex flex-col gap-6 bg-white/95 p-6 md:bg-white/90 md:pl-7 md:pr-6 md:pt-6 md:pb-6 dark:bg-neutral-950 dark:md:bg-neutral-900/90">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-600 dark:text-emerald-300">
            Secure access
          </p>
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-neutral-600 dark:text-neutral-300">
          {['Role-gated', 'MFA-ready', 'Live audit trail'].map((pill) => (
            <span
              key={pill}
              className="rounded-full border border-neutral-200/80 px-3 py-1 text-[11px] font-medium dark:border-white/10 dark:bg-white/5"
            >
              {pill}
            </span>
          ))}
        </div>

        <div className="rounded-2xl border border-white/30 bg-white/60 p-3 shadow-lg backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-emerald-500/20 p-1.5 text-emerald-600 dark:bg-emerald-500/30 dark:text-emerald-200">
              <CheckCircle />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">Zero-trust perimeter</p>
              <p className="mt-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                Every session is verified by AryanVBW security policies and mirrored to Supabase audit logs.
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-neutral-200/70 bg-white/70 p-3 shadow-inner dark:border-white/5 dark:bg-neutral-900">
          <InfiniteScrambler className="text-[10px] leading-4 text-neutral-500 dark:text-emerald-100/80" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-neutral-950" />
        </div>

        <div className="flex items-center justify-end gap-3 text-[10px] text-neutral-500 dark:text-neutral-400">
          <div className="relative h-12 w-10 overflow-hidden rounded-[14px] border border-white/40 bg-white/70 shadow-md backdrop-blur dark:border-white/10 dark:bg-white/5">
            <FaceCard />
          </div>
          <span>Managed by AryanVBW security</span>
        </div>
      </section>
    </div>
  );
};

const FaceCard = () => {
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      className="absolute inset-0 h-full w-full"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    >
      <path
        d="M26.22 78.25c2.679-3.522 1.485-17.776 1.485-17.776-1.084-2.098-1.918-4.288-2.123-5.619-3.573 0-3.7-8.05-3.827-9.937-.102-1.509 1.403-1.383 2.169-1.132-.298-1.3-.92-5.408-1.021-11.446C22.775 24.794 30.94 17.75 40 17.75h.005c9.059 0 17.225 7.044 17.097 14.59-.102 6.038-.723 10.147-1.021 11.446.765-.251 2.271-.377 2.169 1.132-.128 1.887-.254 9.937-3.827 9.937-.205 1.331-1.039 3.521-2.123 5.619 0 0-1.194 14.254 1.485 17.776"
        className="stroke-neutral-500 dark:stroke-neutral-300"
      ></path>
      <path
        d="M27.705 60.474a26.884 26.884 0 0 0 1.577 2.682c1.786 2.642 5.36 6.792 10.718 6.792h.005c5.358 0 8.932-4.15 10.718-6.792a26.884 26.884 0 0 0 1.577-2.682"
        className="stroke-neutral-500 dark:stroke-neutral-300"
      />
      <path
        d="M26.22 78.25c2.679-3.522 1.485-17.776 1.485-17.776-1.084-2.098-1.918-4.288-2.123-5.619-3.573 0-3.7-8.05-3.827-9.937-.102-1.509 1.403-1.383 2.169-1.132-.298-1.3-.92-5.408-1.021-11.446C22.775 24.794 30.94 17.75 40 17.75h.005c9.059 0 17.225 7.044 17.097 14.59-.102 6.038-.723 10.147-1.021 11.446.765-.251 2.271-.377 2.169 1.132-.128 1.887-.254 9.937-3.827 9.937-.205 1.331-1.039 3.521-2.123 5.619 0 0-1.194 14.254 1.485 17.776"
        className="animate-draw-outline stroke-[#06b6d4] dark:stroke-emerald-300 [filter:drop-shadow(0_0_6px_#06b6d4)]"
      ></path>
      <path
        d="M27.705 60.474a26.884 26.884 0 0 0 1.577 2.682c1.786 2.642 5.36 6.792 10.718 6.792h.005c5.358 0 8.932-4.15 10.718-6.792a26.884 26.884 0 0 0 1.577-2.682"
        className="animate-draw stroke-[#06b6d4] dark:stroke-emerald-300 [filter:drop-shadow(0_0_6px_#06b6d4)]"
      />
    </svg>
  );
};

const CheckCircle = () => {
  return (
    <div className="relative">
      <svg width="18" height="18">
        <motion.circle
          cx="9"
          cy="9"
          r="6"
          fill="#06b6d4"
          className="rounded-full [filter:drop-shadow(0_0_1px_#06b6d4)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.3,
            delay: 2.3,
          }}
        />
      </svg>
      <motion.div
        className="absolute left-[5px] top-[5px] flex items-center justify-center text-white dark:text-black"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.3,
          delay: 2.4,
        }}
      >
        <IoMdCheckmark className="size-2" />
      </motion.div>
    </div>
  );
};

type InfiniteScramblerProps = {
  className?: string;
};

const InfiniteScrambler: React.FC<InfiniteScramblerProps> = ({ className }) => {
  const [text, setText] = useState(SCRAMBLED_STRINGS[0]);
  const index = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      index.current = (index.current + 1) % SCRAMBLED_STRINGS.length;
      setText(SCRAMBLED_STRINGS[index.current]);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={cn("font-mono text-[12px] opacity-70", className)}>
      <p className="whitespace-pre-wrap break-words leading-5">
        {text}
      </p>
    </div>
  );
};
