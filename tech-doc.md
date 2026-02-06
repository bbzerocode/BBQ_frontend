# BBQ POS Pro 后端技术方案

## 1. 仓库分析

通过分析前端仓库代码，我们了解到这是一个烧烤店的POS系统，主要功能包括：

### 1.1 核心数据结构

从 `types.ts` 文件中，我们可以看到以下核心数据结构：

- **Dish（菜品）**：包含 id、name、price、image、category、stock、status 等字段
- **Table（餐桌）**：包含 id、name、type、status、pax、time、amount 等字段

### 1.2 主要功能模块

通过分析前端页面组件，我们可以识别出以下主要功能模块：

1. **菜品管理**：
   - 查看菜品列表（按分类筛选）
   - 添加新菜品
   - 修改菜品信息
   - 删除菜品
   - 菜品库存状态管理

2. **餐桌管理**：
   - 查看餐桌列表
   - 添加新餐桌
   - 修改餐桌信息
   - 删除餐桌
   - 餐桌状态管理
   - 二维码点餐设置

3. **订单管理**：
   - 创建订单
   - 查看历史订单
   - 订单详情查看
   - 订单支付（支持多种支付方式）
   - 折扣管理

4. **财务管理**：
   - 账户初始金额设置
   - 账户余额统计
   - 应收应付管理
   - 收支账目监控

5. **统计分析**：
   - 菜品销量统计
   - 销售报表导出

### 1.3 前端技术栈

- React 18.2.0
- React Router DOM 6.22.0
- TypeScript
- Vite 4.5.0
- Tailwind CSS

## 2. 后端系统技术方案

### 2.1. 技术选型

| 分类 | 技术 | 版本 | 选型理由 |
| :--- | :--- | :--- | :--- |
| 语言 | Java | 17 | 编译型语言，性能优异，生态成熟，适合企业级应用。 |
| 框架 | Spring Boot | 3.2.0 | 快速开发，内置Tomcat服务器，自动配置，生态丰富，适合构建RESTful API。 |
| 数据库 | MySQL | 8.0 | 稳定可靠，适合中小型应用，社区支持广泛，与Spring Boot集成良好。 |
| 缓存（可选） | Redis | 7.0+ | 用于缓存热点数据，提高系统性能。 |
| 认证 | JWT | - | 无状态认证，便于水平扩展。 |

### 2.2. 关键设计

#### 2.2.1. 架构设计

- **架构风格**: 集成式单体应用 (Integrated Monolith)。后端逻辑作为独立模块，与前端通过API交互。
- **模块划分**:
  - `bbq-pos-backend`: 后端应用
    - `src/main/java/com/bbqpos/backend`: 主代码目录
      - `controller`: 控制器层，处理HTTP请求
      - `service`: 服务层，实现业务逻辑
      - `repository`: 数据访问层，与数据库交互
      - `model`: 数据模型层，定义实体类
      - `dto`: 数据传输对象，用于API请求和响应
      - `config`: 配置类
      - `security`: 安全认证相关
      - `utils`: 工具类

- **核心流程图 (Mermaid)**:
  ```mermaid
  sequenceDiagram
      participant Client as 前端
      participant Server as 后端API
      participant DB as 数据库

      Client->>Server: POST /api/orders (创建订单)
      Server->>DB: 检查餐桌状态
      alt 餐桌可用
          Server->>DB: 创建订单记录
          Server->>DB: 创建订单详情记录
          Server->>DB: 更新餐桌状态为occupied
          Server-->>Client: 200 OK { "orderId": 1, "status": "pending" }
      else 餐桌不可用
          Server-->>Client: 400 Bad Request { "message": "餐桌当前不可用" }
      end

      Client->>Server: PUT /api/orders/1/pay (支付订单)
      Server->>DB: 检查订单状态
      alt 订单待支付
          Server->>DB: 更新订单状态为paid
          Server->>DB: 更新订单支付信息
          Server->>DB: 更新餐桌状态为empty
          Server->>DB: 记录交易记录
          Server-->>Client: 200 OK { "status": "paid" }
      else 订单已支付
          Server-->>Client: 400 Bad Request { "message": "订单已支付" }
      end
  ```

#### 2.2.2. 目录结构

```plaintext
backend/       # 后端应用
  ├── src/
  │   ├── main/
  │   │   ├── java/com/bbqpos/backend/
  │   │   │   ├── controller/     # 控制器层
  │   │   │   │   ├── AuthController.java
  │   │   │   │   ├── DishController.java
  │   │   │   │   ├── TableController.java
  │   │   │   │   ├── OrderController.java
  │   │   │   │   ├── FinanceController.java
  │   │   │   │   └── StatsController.java
  │   │   │   ├── service/        # 服务层
  │   │   │   │   ├── AuthService.java
  │   │   │   │   ├── DishService.java
  │   │   │   │   ├── TableService.java
  │   │   │   │   ├── OrderService.java
  │   │   │   │   ├── FinanceService.java
  │   │   │   │   └── StatsService.java
  │   │   │   ├── repository/      # 数据访问层
  │   │   │   │   ├── UserRepository.java
  │   │   │   │   ├── DishRepository.java
  │   │   │   │   ├── TableRepository.java
  │   │   │   │   ├── OrderRepository.java
  │   │   │   │   ├── OrderItemRepository.java
  │   │   │   │   ├── AccountRepository.java
  │   │   │   │   ├── TransactionRepository.java
  │   │   │   │   ├── CustomerRepository.java
  │   │   │   │   ├── SupplierRepository.java
  │   │   │   │   ├── ReceivableRepository.java
  │   │   │   │   └── PayableRepository.java
  │   │   │   ├── model/           # 数据模型层
  │   │   │   │   ├── User.java
  │   │   │   │   ├── Dish.java
  │   │   │   │   ├── Table.java
  │   │   │   │   ├── Order.java
  │   │   │   │   ├── OrderItem.java
  │   │   │   │   ├── Account.java
  │   │   │   │   ├── Transaction.java
  │   │   │   │   ├── Customer.java
  │   │   │   │   ├── Supplier.java
  │   │   │   │   ├── Receivable.java
  │   │   │   │   └── Payable.java
  │   │   │   ├── dto/             # 数据传输对象
  │   │   │   │   ├── auth/
  │   │   │   │   ├── dish/
  │   │   │   │   ├── table/
  │   │   │   │   ├── order/
  │   │   │   │   ├── finance/
  │   │   │   │   └── stats/
  │   │   │   ├── config/          # 配置类
  │   │   │   │   ├── SecurityConfig.java
  │   │   │   │   ├── JwtConfig.java
  │   │   │   │   └── CorsConfig.java
  │   │   │   ├── security/        # 安全认证相关
  │   │   │   │   ├── JwtTokenProvider.java
  │   │   │   │   └── CustomUserDetailsService.java
  │   │   │   └── utils/           # 工具类
  │   │   │       ├── DateUtils.java
  │   │   │       └── ResponseUtils.java
  │   │   └── resources/
  │   │       ├── application.yml  # 应用配置
  │   │       └── db/migration/    # 数据库迁移脚本
  │   └── test/                    # 测试代码
  ├── pom.xml                      # Maven依赖管理
  └── README.md                    # 项目说明
```

* 说明：
  * `controller/`（新增）：处理HTTP请求，返回响应。
  * `service/`（新增）：实现业务逻辑，处理复杂业务流程。
  * `repository/`（新增）：数据访问层，与数据库交互。
  * `model/`（新增）：数据模型层，定义数据库表结构。
  * `dto/`（新增）：数据传输对象，用于API请求和响应。
  * `config/`（新增）：应用配置类。
  * `security/`（新增）：安全认证相关。
  * `utils/`（新增）：工具类。

#### 2.2.3. 关键类与函数设计

| 类/函数名 | 说明 | 参数（类型/含义） | 成功返回结构/类型 | 失败返回结构/类型 | 所属文件/模块 | 溯源 |
|----------|------|-----------------|-----------------|-----------------|-------------|------|
| `DishService.createDish()` | 创建菜品 | dishCreateDto: DishCreateDto 菜品创建DTO | `DishDto` 菜品DTO | `{code: 400, message: "参数错误"}` | service/DishService.java | pages/DishForm.tsx |
| `DishService.updateDish()` | 更新菜品 | id: Long 菜品ID<br>dishUpdateDto: DishUpdateDto 菜品更新DTO | `DishDto` 菜品DTO | `{code: 404, message: "菜品不存在"}` | service/DishService.java | pages/DishForm.tsx |
| `DishService.deleteDish()` | 删除菜品 | id: Long 菜品ID | `{code: 200, message: "删除成功"}` | `{code: 404, message: "菜品不存在"}` | service/DishService.java | pages/DishManager.tsx |
| `TableService.createTable()` | 创建餐桌 | tableCreateDto: TableCreateDto 餐桌创建DTO | `TableDto` 餐桌DTO | `{code: 400, message: "参数错误"}` | service/TableService.java | pages/TableForm.tsx |
| `TableService.updateTable()` | 更新餐桌 | id: Long 餐桌ID<br>tableUpdateDto: TableUpdateDto 餐桌更新DTO | `TableDto` 餐桌DTO | `{code: 404, message: "餐桌不存在"}` | service/TableService.java | pages/TableForm.tsx |
| `TableService.updateTableStatus()` | 更新餐桌状态 | id: Long 餐桌ID<br>status: String 状态 | `{code: 200, message: "状态更新成功"}` | `{code: 404, message: "餐桌不存在"}` | service/TableService.java | pages/Monitor.tsx |
| `OrderService.createOrder()` | 创建订单 | orderCreateDto: OrderCreateDto 订单创建DTO | `OrderDto` 订单DTO | `{code: 400, message: "参数错误"}` | service/OrderService.java | pages/Ordering.tsx |
| `OrderService.payOrder()` | 支付订单 | id: Long 订单ID<br>paymentDto: PaymentDto 支付信息DTO | `OrderDto` 订单DTO | `{code: 404, message: "订单不存在"}` | service/OrderService.java | pages/Bills.tsx |
| `FinanceService.updateAccountBalance()` | 更新账户余额 | id: Long 账户ID<br>balanceDto: BalanceDto 余额更新DTO | `AccountDto` 账户DTO | `{code: 404, message: "账户不存在"}` | service/FinanceService.java | pages/Finance.tsx |
| `StatsService.getDishSalesStats()` | 获取菜品销量统计 | startDate: String 开始日期<br>endDate: String 结束日期 | `List<DishSalesStatsDto>` 菜品销量统计列表 | `{code: 400, message: "参数错误"}` | service/StatsService.java | pages/DishStats.tsx |

#### 2.2.4. 数据库与数据结构设计

- **数据库表结构**:

  **`users`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 用户ID |
  | `username` | `VARCHAR(50)` | `NOT NULL UNIQUE` | 用户名 |
  | `password` | `VARCHAR(255)` | `NOT NULL` | 密码（加密存储） |
  | `role` | `ENUM('admin', 'staff')` | `NOT NULL` | 角色 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`dishes`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 菜品ID |
  | `name` | `VARCHAR(255)` | `NOT NULL` | 菜品名称 |
  | `price` | `DECIMAL(10,2)` | `NOT NULL` | 菜品价格 |
  | `image` | `VARCHAR(255)` | | 菜品图片URL |
  | `category` | `VARCHAR(50)` | `NOT NULL` | 菜品分类 |
  | `stock` | `INT` | `NOT NULL` | 菜品库存 |
  | `status` | `ENUM('available', 'low', 'out')` | `NOT NULL` | 库存状态 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`tables`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 餐桌ID |
  | `name` | `VARCHAR(50)` | `NOT NULL` | 餐桌名称 |
  | `type` | `ENUM('hall', 'room', 'terrace')` | `NOT NULL` | 餐桌类型 |
  | `status` | `ENUM('empty', 'occupied', 'cleaning')` | `NOT NULL` | 餐桌状态 |
  | `pax` | `INT` | `NOT NULL` | 容纳人数 |
  | `is_qr_enabled` | `BOOLEAN` | `DEFAULT TRUE` | 是否启用二维码点餐 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`orders`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 订单ID |
  | `table_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES tables(id)` | 餐桌ID |
  | `order_no` | `VARCHAR(50)` | `NOT NULL UNIQUE` | 订单编号 |
  | `status` | `ENUM('pending', 'paid', 'cancelled')` | `NOT NULL` | 订单状态 |
  | `total_amount` | `DECIMAL(10,2)` | `NOT NULL` | 总金额 |
  | `discount` | `DECIMAL(10,2)` | `DEFAULT 0` | 折扣金额 |
  | `final_amount` | `DECIMAL(10,2)` | `NOT NULL` | 最终金额 |
  | `payment_method` | `VARCHAR(50)` | | 支付方式 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |
  | `paid_at` | `TIMESTAMP` | | 支付时间 |

  **`order_items`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 订单详情ID |
  | `order_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES orders(id)` | 订单ID |
  | `dish_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES dishes(id)` | 菜品ID |
  | `quantity` | `INT` | `NOT NULL` | 数量 |
  | `unit_price` | `DECIMAL(10,2)` | `NOT NULL` | 单价 |
  | `subtotal` | `DECIMAL(10,2)` | `NOT NULL` | 小计 |

  **`accounts`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 账户ID |
  | `type` | `ENUM('cash', 'wechat', 'alipay', 'bank')` | `NOT NULL` | 账户类型 |
  | `balance` | `DECIMAL(10,2)` | `NOT NULL DEFAULT 0` | 账户余额 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`transactions`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 交易记录ID |
  | `account_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES accounts(id)` | 账户ID |
  | `type` | `ENUM('income', 'expense')` | `NOT NULL` | 交易类型 |
  | `amount` | `DECIMAL(10,2)` | `NOT NULL` | 交易金额 |
  | `description` | `VARCHAR(255)` | | 交易描述 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |

  **`customers`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 客户ID |
  | `name` | `VARCHAR(50)` | `NOT NULL` | 客户名称 |
  | `phone` | `VARCHAR(20)` | | 客户电话 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`suppliers`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 供应商ID |
  | `name` | `VARCHAR(100)` | `NOT NULL` | 供应商名称 |
  | `contact_person` | `VARCHAR(50)` | | 联系人 |
  | `phone` | `VARCHAR(20)` | | 联系电话 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 |

  **`receivables`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 应收款ID |
  | `customer_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES customers(id)` | 客户ID |
  | `amount` | `DECIMAL(10,2)` | `NOT NULL` | 金额 |
  | `status` | `ENUM('pending', 'paid')` | `NOT NULL` | 状态 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `paid_at` | `TIMESTAMP` | | 支付时间 |

  **`payables`表**
  | 字段名 | 数据类型 | 约束 | 描述 |
  | :--- | :--- | :--- | :--- |
  | `id` | `BIGINT` | `PRIMARY KEY AUTO_INCREMENT` | 应付款ID |
  | `supplier_id` | `BIGINT` | `NOT NULL, FOREIGN KEY REFERENCES suppliers(id)` | 供应商ID |
  | `amount` | `DECIMAL(10,2)` | `NOT NULL` | 金额 |
  | `status` | `ENUM('pending', 'paid')` | `NOT NULL` | 状态 |
  | `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 |
  | `paid_at` | `TIMESTAMP` | | 支付时间 |

- **数据传输对象 (DTOs)**:

  ```java
  // DishCreateDto.java
  public class DishCreateDto {
      private String name;
      private BigDecimal price;
      private String image;
      private String category;
      private int stock;
      private String status;
      // getters and setters
  }

  // DishUpdateDto.java
  public class DishUpdateDto {
      private String name;
      private BigDecimal price;
      private String image;
      private String category;
      private int stock;
      private String status;
      // getters and setters
  }

  // DishDto.java
  public class DishDto {
      private Long id;
      private String name;
      private BigDecimal price;
      private String image;
      private String category;
      private int stock;
      private String status;
      private LocalDateTime createdAt;
      private LocalDateTime updatedAt;
      // getters and setters
  }

  // TableCreateDto.java
  public class TableCreateDto {
      private String name;
      private String type;
      private String status;
      private int pax;
      private boolean isQrEnabled;
      // getters and setters
  }

  // TableUpdateDto.java
  public class TableUpdateDto {
      private String name;
      private String type;
      private String status;
      private int pax;
      private boolean isQrEnabled;
      // getters and setters
  }

  // TableDto.java
  public class TableDto {
      private Long id;
      private String name;
      private String type;
      private String status;
      private int pax;
      private boolean isQrEnabled;
      private LocalDateTime createdAt;
      private LocalDateTime updatedAt;
      // getters and setters
  }

  // OrderCreateDto.java
  public class OrderCreateDto {
      private Long tableId;
      private List<OrderItemCreateDto> items;
      // getters and setters
  }

  // OrderItemCreateDto.java
  public class OrderItemCreateDto {
      private Long dishId;
      private int quantity;
      // getters and setters
  }

  // OrderDto.java
  public class OrderDto {
      private Long id;
      private Long tableId;
      private String tableName;
      private String orderNo;
      private String status;
      private BigDecimal totalAmount;
      private BigDecimal discount;
      private BigDecimal finalAmount;
      private String paymentMethod;
      private List<OrderItemDto> items;
      private LocalDateTime createdAt;
      private LocalDateTime updatedAt;
      private LocalDateTime paidAt;
      // getters and setters
  }

  // PaymentDto.java
  public class PaymentDto {
      private String paymentMethod;
      private BigDecimal discount;
      // getters and setters
  }
  ```

| 配置项 | 类型 | 默认值 | 说明 | 所属文件/模块 | 类型 | 溯源 |
| ----------- | ----- | --- | ------ | ------------ |----| -------- |
| `jwt.secret` | String | - | JWT签名密钥 | application.yml | 新增 | 安全认证需求 |
| `jwt.expiration` | Long | 3600000 | JWT过期时间（毫秒） | application.yml | 新增 | 安全认证需求 |
| `jwt.refreshExpiration` | Long | 86400000 | JWT刷新令牌过期时间（毫秒） | application.yml | 新增 | 安全认证需求 |
| `spring.datasource.url` | String | - | 数据库连接URL | application.yml | 新增 | 数据库配置需求 |
| `spring.datasource.username` | String | - | 数据库用户名 | application.yml | 新增 | 数据库配置需求 |
| `spring.datasource.password` | String | - | 数据库密码 | application.yml | 新增 | 数据库配置需求 |

#### 2.2.4. API 接口设计

| API路径 | 方法 | 模块/文件 | 类型 | 功能描述 | 请求体 (JSON) | 成功响应 (200 OK) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | `controller/AuthController.java` | `Router` | 用户登录 | `{"username": "admin", "password": "password"}` | `{"accessToken": "...", "refreshToken": "...", "user": {...}}` |
| `/api/auth/logout` | `POST` | `controller/AuthController.java` | `Router` | 用户登出 | N/A | `{"message": "登出成功"}` |
| `/api/auth/me` | `GET` | `controller/AuthController.java` | `Router` | 获取当前用户信息 | N/A | `{"id": 1, "username": "admin", "role": "admin"}` |
| `/api/dishes` | `GET` | `controller/DishController.java` | `Router` | 获取菜品列表 | N/A | `[{"id": 1, "name": "秘制烤排骨", "price": 48, ...}]` |
| `/api/dishes/{id}` | `GET` | `controller/DishController.java` | `Router` | 获取菜品详情 | N/A | `{"id": 1, "name": "秘制烤排骨", "price": 48, ...}` |
| `/api/dishes` | `POST` | `controller/DishController.java` | `Router` | 创建菜品 | `{"name": "秘制烤排骨", "price": 48, "category": "荤菜", ...}` | `{"id": 1, "name": "秘制烤排骨", "price": 48, ...}` |
| `/api/dishes/{id}` | `PUT` | `controller/DishController.java` | `Router` | 更新菜品 | `{"name": "秘制烤排骨", "price": 58, "category": "荤菜", ...}` | `{"id": 1, "name": "秘制烤排骨", "price": 58, ...}` |
| `/api/dishes/{id}` | `DELETE` | `controller/DishController.java` | `Router` | 删除菜品 | N/A | `{"message": "删除成功"}` |
| `/api/dishes/categories` | `GET` | `controller/DishController.java` | `Router` | 获取菜品分类 | N/A | `["荤菜", "素菜", "爆炒", "主食", "酒水", "其他"]` |
| `/api/tables` | `GET` | `controller/TableController.java` | `Router` | 获取餐桌列表 | N/A | `[{"id": 1, "name": "01", "type": "hall", "status": "empty", ...}]` |
| `/api/tables/{id}` | `GET` | `controller/TableController.java` | `Router` | 获取餐桌详情 | N/A | `{"id": 1, "name": "01", "type": "hall", "status": "empty", ...}` |
| `/api/tables` | `POST` | `controller/TableController.java` | `Router` | 创建餐桌 | `{"name": "01", "type": "hall", "status": "empty", "pax": 4, ...}` | `{"id": 1, "name": "01", "type": "hall", "status": "empty", ...}` |
| `/api/tables/{id}` | `PUT` | `controller/TableController.java` | `Router` | 更新餐桌 | `{"name": "01", "type": "hall", "status": "empty", "pax": 6, ...}` | `{"id": 1, "name": "01", "type": "hall", "status": "empty", ...}` |
| `/api/tables/{id}` | `DELETE` | `controller/TableController.java` | `Router` | 删除餐桌 | N/A | `{"message": "删除成功"}` |
| `/api/tables/{id}/status` | `PUT` | `controller/TableController.java` | `Router` | 更新餐桌状态 | `{"status": "occupied"}` | `{"id": 1, "name": "01", "status": "occupied", ...}` |
| `/api/orders` | `GET` | `controller/OrderController.java` | `Router` | 获取订单列表 | N/A | `[{"id": 1, "orderNo": "ORD-20231024-001", "tableName": "01", ...}]` |
| `/api/orders/{id}` | `GET` | `controller/OrderController.java` | `Router` | 获取订单详情 | N/A | `{"id": 1, "orderNo": "ORD-20231024-001", "tableName": "01", "items": [...], ...}` |
| `/api/orders` | `POST` | `controller/OrderController.java` | `Router` | 创建订单 | `{"tableId": 1, "items": [{"dishId": 1, "quantity": 2}, ...]}` | `{"id": 1, "orderNo": "ORD-20231024-001", "tableName": "01", ...}` |
| `/api/orders/{id}/pay` | `PUT` | `controller/OrderController.java` | `Router` | 支付订单 | `{"paymentMethod": "微信支付", "discount": 10}` | `{"id": 1, "orderNo": "ORD-20231024-001", "status": "paid", ...}` |
| `/api/accounts` | `GET` | `controller/FinanceController.java` | `Router` | 获取账户列表 | N/A | `[{"id": 1, "type": "cash", "balance": 12450, ...}]` |
| `/api/accounts/{id}` | `GET` | `controller/FinanceController.java` | `Router` | 获取账户详情 | N/A | `{"id": 1, "type": "cash", "balance": 12450, ...}` |
| `/api/accounts/{id}/balance` | `PUT` | `controller/FinanceController.java` | `Router` | 更新账户余额 | `{"balance": 15000}` | `{"id": 1, "type": "cash", "balance": 15000, ...}` |
| `/api/receivables` | `GET` | `controller/FinanceController.java` | `Router` | 获取应收款 | N/A | `[{"id": 1, "customerName": "李老板", "amount": 1240, ...}]` |
| `/api/receivables/{id}/pay` | `PUT` | `controller/FinanceController.java` | `Router` | 结算应收款 | `{"paymentMethod": "微信支付"}` | `{"id": 1, "customerName": "李老板", "amount": 1240, "status": "paid", ...}` |
| `/api/payables` | `GET` | `controller/FinanceController.java` | `Router` | 获取应付款 | N/A | `[{"id": 1, "supplierName": "王记酒水批发", "amount": 4890, ...}]` |
| `/api/payables/{id}/pay` | `PUT` | `controller/FinanceController.java` | `Router` | 支付应付款 | `{"paymentMethod": "银行卡"}` | `{"id": 1, "supplierName": "王记酒水批发", "amount": 4890, "status": "paid", ...}` |
| `/api/stats/sales` | `GET` | `controller/StatsController.java` | `Router` | 获取销售统计 | N/A | `{"totalSales": 58700, "totalOrders": 320, ...}` |
| `/api/stats/dishes` | `GET` | `controller/StatsController.java` | `Router` | 获取菜品销量统计 | N/A | `[{"dishName": "秘制烤排骨", "quantity": 482, "amount": 23136, ...}]` |
| `/api/stats/finance` | `GET` | `controller/StatsController.java` | `Router` | 获取财务统计 | N/A | `{"cashBalance": 12450, "wechatBalance": 86920.5, ...}` |

#### 2.2.5. 主业务流程与调用链

- **创建订单流程**:

  ```mermaid
  flowchart TD
      A[接收创建订单请求<br>controller/OrderController.java:createOrder] --> B[参数校验<br>service/OrderService.java:validateOrderCreate]
      B --> C[检查餐桌状态<br>service/TableService.java:getTableById]
      C --> D[创建订单<br>service/OrderService.java:createOrder]
      D --> E[生成订单编号<br>service/OrderService.java:generateOrderNo]
      E --> F[计算订单金额<br>service/OrderService.java:calculateOrderAmount]
      F --> G[保存订单<br>repository/OrderRepository.java:save]
      G --> H[保存订单详情<br>repository/OrderItemRepository.java:saveAll]
      H --> I[更新餐桌状态为occupied<br>service/TableService.java:updateTableStatus]
      I --> J[返回订单信息<br>controller/OrderController.java:createOrder]
  ```

  调用链：
  * `controller/OrderController.java:createOrder()` → `service/OrderService.java:createOrder()` → `repository/OrderRepository.java:save()`
  * `service/OrderService.java:createOrder()` → `service/TableService.java:updateTableStatus()` → `repository/TableRepository.java:save()`

- **支付订单流程**:

  ```mermaid
  flowchart TD
      A[接收支付订单请求<br>controller/OrderController.java:payOrder] --> B[参数校验<br>service/OrderService.java:validateOrderPay]
      B --> C[获取订单信息<br>service/OrderService.java:getOrderById]
      C --> D[检查订单状态<br>service/OrderService.java:checkOrderStatus]
      D --> E[计算最终金额<br>service/OrderService.java:calculateFinalAmount]
      E --> F[更新订单状态为paid<br>service/OrderService.java:updateOrderStatus]
      F --> G[记录支付信息<br>service/OrderService.java:recordPaymentInfo]
      G --> H[更新餐桌状态为empty<br>service/TableService.java:updateTableStatus]
      H --> I[创建交易记录<br>service/FinanceService.java:createTransaction]
      I --> J[更新账户余额<br>service/FinanceService.java:updateAccountBalance]
      J --> K[返回更新后的订单信息<br>controller/OrderController.java:payOrder]
  ```

  调用链：
  * `controller/OrderController.java:payOrder()` → `service/OrderService.java:payOrder()` → `repository/OrderRepository.java:save()`
  * `service/OrderService.java:payOrder()` → `service/TableService.java:updateTableStatus()` → `repository/TableRepository.java:save()`
  * `service/OrderService.java:payOrder()` → `service/FinanceService.java:createTransaction()` → `repository/TransactionRepository.java:save()`
  * `service/FinanceService.java:createTransaction()` → `service/FinanceService.java:updateAccountBalance()` → `repository/AccountRepository.java:save()`

- **菜品销量统计流程**:

  ```mermaid
  flowchart TD
      A[接收销量统计请求<br>controller/StatsController.java:getDishSalesStats] --> B[参数校验<br>service/StatsService.java:validateStatsParams]
      B --> C[查询订单详情<br>repository/OrderItemRepository.java:findByOrderCreatedAtBetween]
      C --> D[按菜品分组统计<br>service/StatsService.java:aggregateDishSales]
      D --> E[计算销量百分比<br>service/StatsService.java:calculateSalesPercentage]
      E --> F[返回统计结果<br>controller/StatsController.java:getDishSalesStats]
  ```

  调用链：
  * `controller/StatsController.java:getDishSalesStats()` → `service/StatsService.java:getDishSalesStats()` → `repository/OrderItemRepository.java:findByOrderCreatedAtBetween()`

## 3. 部署与集成方案

### 3.1. 依赖与环境

| 依赖 | 版本/范围 | 用途 | 安装命令 | 所属文件/配置 |
| :--- | :--- | :--- | :--- | :--- |
| `spring-boot-starter-web` | `3.2.0` | Web应用支持 | `Maven` | `pom.xml` |
| `spring-boot-starter-data-jpa` | `3.2.0` | JPA数据访问 | `Maven` | `pom.xml` |
| `spring-boot-starter-security` | `3.2.0` | 安全认证 | `Maven` | `pom.xml` |
| `mysql-connector-java` | `8.0.33` | MySQL驱动 | `Maven` | `pom.xml` |
| `jjwt` | `0.12.3` | JWT令牌生成与验证 | `Maven` | `pom.xml` |
| `lombok` | `1.18.30` | 简化Java代码 | `Maven` | `pom.xml` |
| `spring-boot-starter-test` | `3.2.0` | 测试支持 | `Maven` | `pom.xml` |

### 3.3. 集成与启动方案

- **配置文件 (`application.yml`)**:

  ```yaml
  spring:
    datasource:
      url: jdbc:mysql://localhost:3306/bbq_pos_pro?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai
      username: root
      password: password
      driver-class-name: com.mysql.cj.jdbc.Driver
    jpa:
      hibernate:
        ddl-auto: update
      show-sql: true
      properties:
        hibernate:
          format_sql: true
    security:
      jwt:
        secret: your-secret-key
        expiration: 3600000
        refresh-expiration: 86400000
    cors:
      allowed-origins: "*"
      allowed-methods: "*"
      allowed-headers: "*"

  server:
    port: 8080
    servlet:
      context-path: /api
  ```

- **启动脚本 (`start.sh`)**:

  ```bash
  #!/bin/bash
  java -jar bbq-pos-backend.jar
  ```

- **编译打包脚本 (`build.sh`)**:

  ```bash
  #!/bin/bash
  mvn clean package -DskipTests
  ```

### 4. 代码安全性

#### 4.1. 注意事项

1. **SQL注入攻击**：使用JPA时，避免直接拼接SQL语句，使用参数化查询。
2. **跨站脚本攻击 (XSS)**：对用户输入进行验证和转义，特别是菜品名称、描述等字段。
3. **跨站请求伪造 (CSRF)**：为API添加CSRF保护，特别是修改数据的请求。
4. **密码安全**：使用BCrypt等安全算法加密存储用户密码，避免明文存储。
5. **JWT令牌泄露**：设置合理的令牌过期时间，实现令牌刷新机制。
6. **权限控制**：实现基于角色的访问控制，确保普通员工只能访问授权的功能。
7. **敏感信息泄露**：避免在日志中记录敏感信息，如密码、令牌等。
8. **API限流**：对API请求进行限流，防止恶意请求导致系统过载。
9. **输入验证**：对所有用户输入进行严格验证，确保数据格式正确。
10. **错误处理**：统一错误处理，避免向客户端暴露详细的错误信息。

#### 4.2. 解决方案

1. **SQL注入防护**：
   - 使用Spring Data JPA的Repository接口，避免直接编写SQL。
   - 如需编写自定义SQL，使用@Query注解并使用参数占位符。

2. **XSS防护**：
   - 使用Spring Security的XSS防护功能。
   - 在前端使用React的自动转义功能。

3. **CSRF防护**：
   - 使用Spring Security的CSRF防护功能。
   - 对修改数据的请求使用POST、PUT、DELETE方法，避免使用GET方法。

4. **密码安全**：
   - 使用Spring Security的PasswordEncoder接口，实现BCrypt加密。
   - 示例代码：
     ```java
     @Bean
     public PasswordEncoder passwordEncoder() {
         return new BCryptPasswordEncoder();
     }
     ```

5. **JWT安全**：
   - 设置合理的令牌过期时间。
   - 实现令牌刷新机制。
   - 在令牌中只存储必要的信息。

6. **权限控制**：
   - 使用Spring Security的@PreAuthorize注解实现方法级别的权限控制。
   - 示例代码：
     ```java
     @PreAuthorize("hasRole('admin')")
     @DeleteMapping("/{id}")
     public ResponseEntity<?> deleteDish(@PathVariable Long id) {
         // 实现代码
     }
     ```

7. **敏感信息保护**：
   - 使用Logback配置，避免记录敏感信息。
   - 在配置文件中使用环境变量或加密存储敏感信息。

8. **API限流**：
   - 使用Spring Cloud Gateway或第三方库实现API限流。
   - 对关键接口设置合理的限流规则。

9. **输入验证**：
   - 使用Spring Validation框架对输入进行验证。
   - 在DTO类中使用注解进行验证，示例：
     ```java
     public class DishCreateDto {
         @NotBlank
         @Size(max = 255)
         private String name;
         
         @NotNull
         @Positive
         private BigDecimal price;
         // 其他字段
     }
     ```

10. **错误处理**：
    - 实现全局异常处理器，统一处理错误。
    - 向客户端返回友好的错误信息，避免暴露内部错误详情。
    - 示例代码：
      ```java
      @RestControllerAdvice
      public class GlobalExceptionHandler {
          @ExceptionHandler(Exception.class)
          public ResponseEntity<?> handleException(Exception e) {
              // 记录错误日志
              // 返回友好的错误信息
              return ResponseEntity.badRequest().body("操作失败，请稍后重试");
          }
      }
      ```