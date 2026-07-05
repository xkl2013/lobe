@journey @P0 @page
Feature: Page 笔记 CRUD 操作

  作为用户，我希望能够创建、编辑和管理笔记页面，
  以便记录和组织我的笔记和文档

  Background:
    Given 用户已登录系统

  # ============================================
  # 创建
  # ============================================

  @PAGE-CREATE-001
  Scenario: 创建新笔记
    Given 用户在 Page 页面
    When 用户点击新建笔记按钮
    Then 应该创建一个新的笔记
    And 笔记列表中应该显示新笔记

  # ============================================
  # 重命名
  # ============================================

  @PAGE-RENAME-001
  Scenario: 通过右键菜单重命名笔记
    Given 用户在 Page 页面有一个笔记
    When 用户右键点击该笔记
    And 用户在菜单中选择重命名
    And 用户输入新的笔记名称 "My Renamed Page"
    Then 该笔记名称应该更新为 "My Renamed Page"

  @PAGE-RENAME-002 @P1
  Scenario: 重命名笔记后按 Enter 确认
    Given 用户在 Page 页面有一个笔记
    When 用户右键点击该笔记
    And 用户在菜单中选择重命名
    And 用户输入新的笔记名称 "Enter Confirmed Page" 并按 Enter
    Then 该笔记名称应该更新为 "Enter Confirmed Page"

  # ============================================
  # 复制
  # ============================================

  @PAGE-DUPLICATE-001 @P1
  Scenario: 复制笔记
    Given 用户在 Page 页面有一个笔记 "Original Page"
    When 用户右键点击该笔记
    And 用户在菜单中选择复制
    Then 笔记列表中应该出现 "Original Page (Copy)"

  # ============================================
  # 删除
  # ============================================

  @PAGE-DELETE-001
  Scenario: 删除笔记
    Given 用户在 Page 页面有一个笔记
    When 用户右键点击该笔记
    And 用户在菜单中选择删除
    And 用户在弹窗中确认删除
    Then 该笔记应该从列表中移除
