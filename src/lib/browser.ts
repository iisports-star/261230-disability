/**
 * 카카오톡, 네이버, 인스타그램 같은 앱 안에서 열린 브라우저인지 확인합니다.
 * 구글은 이런 브라우저에서의 로그인을 막기 때문에 미리 안내해야 합니다.
 */
export const isInAppBrowser = (userAgent = navigator.userAgent) =>
  /KAKAOTALK|KAKAOSTORY|NAVER\(inapp|Instagram|FBAN|FBAV|FB_IAB|Line\/|DaumApps|everytimeApp|; wv\)/i.test(
    userAgent,
  )
