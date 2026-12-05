cmake_minimum_required(VERSION 3.22...4.2)

if(NOT DEFINED MPODE_MAJOR)
	set(MPODE_MAJOR 0)
	set(MPODE_MINOR 1)
	set(MPODE_PATCH 0)
endif()

project(mp_ode
	DESCRIPTION "Mixed-precision ODE solvers: MTL5 linear algebra + Universal number systems"
	VERSION "${MPODE_MAJOR}.${MPODE_MINOR}.${MPODE_PATCH}"
	LANGUAGES CXX
	HOMEPAGE_URL "https://github.com/stillwater-sc/mp-ode"
)

set(PROJECT_VERSION_MAJOR ${MPODE_MAJOR})
set(PROJECT_VERSION_MINOR ${MPODE_MINOR})
set(PROJECT_VERSION_PATCH ${MPODE_PATCH})

# Header-only interface library that composes MTL5 + Universal.
add_library(${PROJECT_NAME} INTERFACE)
add_library(sw::mp_ode ALIAS ${PROJECT_NAME})

target_compile_features(${PROJECT_NAME} INTERFACE cxx_std_20)

# Defines CMAKE_INSTALL_INCLUDEDIR, which the INSTALL_INTERFACE below needs.
include(GNUInstallDirs)
target_include_directories(${PROJECT_NAME} INTERFACE
	$<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
	$<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>
)

####
# Dependencies
#
# Strategy: try find_package first (for system/installed copies), then fall
# back to FetchContent from GitHub (both dependencies are header-only). Local
# checkouts can be used without network via, e.g.:
#   -DFETCHCONTENT_SOURCE_DIR_UNIVERSAL=/path/to/universal
#   -DFETCHCONTENT_SOURCE_DIR_MTL5=/path/to/mtl5
include(FetchContent)

# Whether each dependency came from an installed package, for the
# find_dependency() calls in cmake/mp_odeConfig.cmake.in.
set(MPODE_DEPENDS_ON_UNIVERSAL_PACKAGE FALSE)
set(MPODE_DEPENDS_ON_MTL5_PACKAGE FALSE)

# Universal number arithmetic library (header-only)
find_package(universal CONFIG QUIET)
if(universal_FOUND)
	target_link_libraries(${PROJECT_NAME} INTERFACE universal::universal)
	set(MPODE_DEPENDS_ON_UNIVERSAL_PACKAGE TRUE)
	message(STATUS "Found Universal via find_package")
else()
	message(STATUS "Universal not found via find_package, fetching headers from GitHub")
	FetchContent_Declare(universal
		GIT_REPOSITORY https://github.com/stillwater-sc/universal.git
		GIT_TAG        main
		GIT_SHALLOW    TRUE
		# Header-only: SOURCE_SUBDIR names a directory with no CMakeLists.txt, so
		# MakeAvailable populates the sources but does NOT add_subdirectory
		# (avoids building universal's own targets).
		SOURCE_SUBDIR  _header_only_no_build
	)
	FetchContent_MakeAvailable(universal)
	# Universal headers use two include conventions:
	#   - External: #include <sw/universal/...>  (needs include/)
	#   - Internal: #include <universal/...>     (needs include/sw/)
	target_include_directories(${PROJECT_NAME} INTERFACE
		$<BUILD_INTERFACE:${universal_SOURCE_DIR}/include>
		$<BUILD_INTERFACE:${universal_SOURCE_DIR}/include/sw>)
endif()

# MTL5 linear algebra library (header-only)
find_package(MTL5 CONFIG QUIET)
if(MTL5_FOUND)
	target_link_libraries(${PROJECT_NAME} INTERFACE MTL5::mtl5)
	set(MPODE_DEPENDS_ON_MTL5_PACKAGE TRUE)
	message(STATUS "Found MTL5 via find_package")
else()
	message(STATUS "MTL5 not found via find_package, fetching headers from GitHub")
	FetchContent_Declare(mtl5
		GIT_REPOSITORY https://github.com/stillwater-sc/mtl5.git
		GIT_TAG        main
		GIT_SHALLOW    TRUE
		# Header-only: SOURCE_SUBDIR names a directory with no CMakeLists.txt, so
		# MakeAvailable populates the sources but does NOT add_subdirectory
		# (avoids building mtl5's own targets).
		SOURCE_SUBDIR  _header_only_no_build
	)
	FetchContent_MakeAvailable(mtl5)
	target_include_directories(${PROJECT_NAME} INTERFACE
		$<BUILD_INTERFACE:${mtl5_SOURCE_DIR}/include>)
endif()

####
# Compiler-specific settings
target_compile_options(${PROJECT_NAME} INTERFACE
	$<$<CXX_COMPILER_ID:MSVC>:/W4 /permissive->
	$<$<CXX_COMPILER_ID:GNU>:-Wall -Wextra -Wpedantic>
	$<$<CXX_COMPILER_ID:Clang>:-Wall -Wextra -Wpedantic>
	$<$<CXX_COMPILER_ID:AppleClang>:-Wall -Wextra -Wpedantic>
)

####
# Build options
option(MPODE_BUILD_APPLICATIONS "Build demonstration applications" ON)
option(MPODE_BUILD_TESTS        "Build unit tests"                 ON)

if(MPODE_BUILD_APPLICATIONS)
	add_subdirectory(applications)
endif()

if(MPODE_BUILD_TESTS)
	enable_testing()
	add_subdirectory(tests)
endif()

####
# Install
install(TARGETS ${PROJECT_NAME} EXPORT mp_odeTargets)

install(DIRECTORY include/
	DESTINATION ${CMAKE_INSTALL_INCLUDEDIR}
	FILES_MATCHING PATTERN "*.hpp"
)

install(EXPORT mp_odeTargets
	FILE mp_odeTargets.cmake
	NAMESPACE sw::
	DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/mp_ode
)

include(CMakePackageConfigHelpers)

configure_package_config_file(
	${CMAKE_CURRENT_SOURCE_DIR}/cmake/mp_odeConfig.cmake.in
	${CMAKE_CURRENT_BINARY_DIR}/mp_odeConfig.cmake
	INSTALL_DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/mp_ode
)

write_basic_package_version_file(
	${CMAKE_CURRENT_BINARY_DIR}/mp_odeConfigVersion.cmake
	VERSION ${PROJECT_VERSION}
	COMPATIBILITY SameMajorVersion
)

install(FILES
	${CMAKE_CURRENT_BINARY_DIR}/mp_odeConfig.cmake
	${CMAKE_CURRENT_BINARY_DIR}/mp_odeConfigVersion.cmake
	DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/mp_ode
)
