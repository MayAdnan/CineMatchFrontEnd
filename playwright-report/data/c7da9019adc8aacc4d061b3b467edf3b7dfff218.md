# Page snapshot

```yaml
- generic [ref=e2]:
  - region "Notifications (F8)":
    - list
  - region "Notifications alt+T"
  - generic [ref=e4]:
    - generic [ref=e5]:
      - img [ref=e7]
      - heading "CineMatch" [level=3] [ref=e9]
      - paragraph [ref=e10]: Create an account to get started
    - generic [ref=e11]:
      - generic [ref=e12]:
        - generic [ref=e13]:
          - text: Email
          - textbox "Email" [ref=e14]:
            - /placeholder: you@example.com
            - text: swipe-1762342500591@example.com
        - generic [ref=e15]:
          - text: Password
          - textbox "Password" [ref=e16]:
            - /placeholder: ••••••••
            - text: password123
        - button "Sign Up" [ref=e17] [cursor=pointer]
      - button "Already have an account? Sign in" [ref=e19] [cursor=pointer]
```